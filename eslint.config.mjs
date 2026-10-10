import next from "eslint-config-next";

const config = [...next, { ignores: [".next/**", "public/posts/**"] }];

export default config;
