import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

// Social card in the blog's terminal look; used for the home page and for posts without a cover.
export function ogImage({ kicker, title, footer }: { kicker: string; title: string; footer: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 80px",
          background: "radial-gradient(circle at 85% 15%, #14301f 0%, #0a0a0a 55%)",
          color: "#e5e5e5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 24, color: "#22c55e", letterSpacing: 2, textTransform: "uppercase" }}>{kicker}</div>
          <div style={{ display: "flex", fontSize: title.length > 70 ? 54 : 66, fontWeight: 700, lineHeight: 1.1, marginTop: 24, maxWidth: 1000 }}>
            {title}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              borderRadius: 12,
              background: "#e5e5e5",
              color: "#0a0a0a",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            bk
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#8a8a8a" }}>{footer}</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
