import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "Burak Karaman · Engineering notes";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ kicker: "Engineering notes", title: "Notes from building real software.", footer: "Burak Karaman · Full stack developer, Hamburg" });
}
