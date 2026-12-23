import { ImageResponse } from "next/og";

export const alt = "THE FIFTH DIMENSION — Medapati Uday Sai Reddy, Software Developer & Photographer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 78% 42%, rgba(99,102,241,0.42) 0%, rgba(99,102,241,0) 34%), radial-gradient(circle at 62% 72%, rgba(141,232,255,0.24) 0%, rgba(141,232,255,0) 30%), #050505",
          color: "#f5f5f7",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* orbit rings */}
        <div
          style={{
            position: "absolute",
            right: 70,
            top: 95,
            width: 420,
            height: 420,
            borderRadius: 999,
            border: "2px solid rgba(141,232,255,0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 280,
              height: 280,
              borderRadius: 999,
              border: "1px solid rgba(245,245,247,0.28)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "radial-gradient(circle at 35% 30%, #d7dce5 0%, #4a4f66 38%, #0b0c18 72%)",
            }}
          >
            <div style={{ fontSize: 168, fontWeight: 700, color: "#050505", lineHeight: 1 }}>U</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 20, letterSpacing: "0.22em", color: "#969ba5" }}>
          <div style={{ width: 34, height: 2, background: "#8de8ff" }} />
          THE FIFTH DIMENSION
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 800 }}>
          <div style={{ fontSize: 22, letterSpacing: "0.16em", color: "#8de8ff" }}>MEDAPATI</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 92, fontWeight: 600, letterSpacing: "-0.045em", lineHeight: 0.94 }}>
            <span>UDAY SAI</span><span>REDDY</span>
          </div>
          <div style={{ display: "flex", gap: 10, fontSize: 28, color: "#d7dce5", lineHeight: 1.35 }}>
            Software Developer <span style={{ color: "#6366f1" }}>/</span> Photographer
          </div>
          <div style={{ fontSize: 20, color: "#969ba5", maxWidth: 640, lineHeight: 1.4 }}>
            Identity · Engineering · Innovation · Perspective · Intelligence
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 18, color: "#969ba5", letterSpacing: "0.08em" }}>
          <span>AN INTERACTIVE, AI-POWERED DIGITAL UNIVERSE</span>
          <span style={{ color: "#8de8ff" }}>CORE ONLINE</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
