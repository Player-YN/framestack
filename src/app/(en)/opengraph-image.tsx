import { ImageResponse } from "next/og";

export const alt = "FrameStack, AI agent video editing tools";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0B0B0F",
          color: "#F2F2F5",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: "#A78BFA" }}>
          FRAMESTACK
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", fontSize: 76, lineHeight: 1 }}>
            AI agent video editing tools.
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#8B8B9A" }}>
            MCP servers, editing APIs, chat editors. Every attribute has a receipt.
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
