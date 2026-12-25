---
title: "I told UFW to deny port 5432. The port stayed open."
description: "Why a port Docker publishes stays reachable behind a UFW deny rule, how I built a tool that shows it per port with the compose line that caused it, and what broke the first time I ran it on a real machine."
date: 2026-12-25
category: Security
tags: [docker, ufw, iptables, typescript]
cover: img/cover.png
---

What would happen if you put a database on a server, published its port, and then told the firewall to deny that port?

I thought I knew the answer. Here is the setup, from a practice stack I built to find out. Part of a compose file, the kind that gets written in ten minutes and then lives for two years:

```yaml
  db:
    image: postgres:16
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: postgres
```

And this is the firewall on the server it runs on:

```
Status: active
Default: deny (incoming), allow (outgoing), deny (routed)

To                         Action      From
22/tcp                     ALLOW IN    Anywhere
5432                       DENY IN     Anywhere
```

Default deny, SSH allowed, and an explicit deny for the database on top, in case the default was not clear enough. If you asked me whether Postgres is reachable on that machine, I would have said no and pointed at the second table.

It is reachable. The ruleset on that same machine also contains these two lines, and nobody typed them:

```
-A DOCKER ! -i br-e46999c6456b -p tcp -m tcp --dport 5432 -j DNAT --to-destination 172.18.0.2:5432
-A DOCKER -d 172.18.0.2/32 ! -i br-e46999c6456b -o br-e46999c6456b -p tcp -m tcp --dport 5432 -j ACCEPT
```

Docker wrote them when the container started. The first one rewrites the destination of an incoming packet to the container's address before any filtering happens. After that the packet is no longer addressed to the host, so it is forwarded instead of delivered, and the second line accepts it on the way through. UFW's deny sits in the chain for packets addressed to the host itself. This packet never passes it.

None of this is new. It is in Docker's documentation and in a long list of forum threads. What bothered me was that I could not look at a server and say which ports it applied to. `ufw status` shows what I asked for. `iptables-save` shows what happens, in a few hundred lines. The compose file shows which line caused it. Three places, and the answer is in the join.

## What I built

[exposure](https://github.com/karamanburak/exposure) started as a scanner for the compose file alone. It reads the file before anything is deployed and reports what would be reachable: the published database, a Node.js inspector on `0.0.0.0`, Grafana with `admin` as its password, a RabbitMQ admin UI that a Caddyfile routes to a public subdomain although it has no published port of its own. Each finding has a file, a line and a change to paste. It runs in a pull request as a GitHub Action. The repository has a deliberately broken stack in `lab/vulnerable`; the scanner reports 23 findings on it and none on the repaired copy next to it.

That part was the easier half. A file is a file.

The second half is `exposure audit`. On the server you collect five command outputs into a folder: `ss -tulnp`, `docker inspect`, `ufw status verbose`, `iptables-save`, `ip6tables-save`, plus the compose files. The audit joins them. For every listening port it works out which container holds it, which compose line published it, and what the real ruleset does with a packet for it. I call the result a door map.

## The first run on a real machine

I wrote the parsers against fixtures I had typed by hand in each command's output format. 191 tests, all green. Then I started an Ubuntu VM, turned on UFW with the rules above, brought up the lab stack and collected the folder.

The first door map had ten doors marked `unknown`. Every IPv6 door on the machine.

The cause was a rule UFW installs on every machine and that I had never seen, because I had never put it in a fixture: it drops IPv6 packets with a type 0 routing header (`-m rt --rt-type 0`). My rule walker met a match it did not know and, correctly, refused to guess. One unknown match early in the chain made everything after it unknown. The same run turned up two more: a DHCP rule matching on source port, and a link-local address that `ss` prints as `[fe80::…]%ens3`, which my parser cut in the wrong place.

I am glad about one decision from before that run. When the walker cannot decide, the door is `unknown`, and the report refuses to print its green "no findings" line while any door is unknown. A wrong "blocked" would have looked fine and been false.

After the three fixes, the same collected folder gave this (shortened):

```
  PORT       ADDRESS  REACH    UFW    OWNER                    SOURCE
  22/tcp     0.0.0.0  public   allow  sshd, systemd (host)     -
  5432/tcp   0.0.0.0  public   deny   vulnerable-db-1 (db)     …/docker-compose.yml:18
  5432/tcp   ::       blocked  deny   vulnerable-db-1 (db)     …/docker-compose.yml:18
  6379/tcp   0.0.0.0  public   deny   vulnerable-cache-1       …/docker-compose.yml:26
  6379/tcp   ::       blocked  deny   vulnerable-cache-1       …/docker-compose.yml:26

  HIGH  PostgreSQL on 5432/tcp is open to the internet although UFW denies it   EXP101 · line 18 · db
```

25 doors, seven findings of that kind, each on a compose line.

Look at the two rows for 5432. Over IPv4 the port is public. Over IPv6 it is blocked, and the rule that decides is UFW's own drop. I did not expect that split. The container network in this setup has no IPv6 of its own, so there is no rewrite rule for it in `ip6tables-save`. What listens on `[::]:5432` is `docker-proxy`, a process on the host. A packet for it is addressed to the host, and UFW gets its say. Same port, same container, same deny rule, opposite outcome per address family. I would not have found that by reading `ufw status`.

The output of that VM is now a test fixture in the repository, with `docker inspect` cut down to the fields the audit reads so that no environment variables are in it.

## What it does not do

It has seen one real setup: that Ubuntu VM. Another distribution may print something it cannot read yet, and then you will get `unknown`, which is the point of having it.

It reads iptables. A server whose firewall is written only in nftables is not judged.

"Public" is a verdict about the ruleset: this is what the rules do with a packet from outside. The tool sends no packets, and the VM was on a private network, so I did not confirm it from the internet. A cloud provider's firewall in front of the machine is also outside what it can see.

It is not the only tool that knows about Docker and UFW. Others flag the bypass for the host as a whole or analyse iptables in depth. What I wanted, and did not find, was the answer per port with the compose line next to it.

## Smaller things

The rules are plain functions over parsed files. There is no model in the loop that decides what is a finding. There is an `exposure mcp` command that lets an AI assistant run the scan and the audit and explain the results; it gets the same findings the terminal prints. Claude Code connects to it and lists its tools. I have not yet tested an assistant calling them end to end.

The fix for the database, by the way, is one line:

```yaml
    ports:
      - "127.0.0.1:5432:5432"
```

and an SSH tunnel when you need to reach it.

If you would rather play this than read it: I also made a small browser puzzle on top of the same scanner, [Backlot](https://karamanburak.github.io/backlot/). Its fifth scene is this exact problem, with a guard standing at the wrong gate.

The code is at [github.com/karamanburak/exposure](https://github.com/karamanburak/exposure), MIT licensed. If you run it against a server of your own and it prints `unknown` somewhere, I would like to see the rule it stopped at.