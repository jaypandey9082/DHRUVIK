import { ImageResponse } from "next/og";

export const alt = "DHRUVIK: Too many tools, too much manual work. We build the one AI system that runs it. AI studio for automation, apps and AI content, Mumbai.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CREAM = "#F8F7F3";
const GRID = "#E7E5DE";
const INK = "#141414";
const MUTED = "#6B6862";
const ORANGE = "#FF7A45";
const STAGE = "#16161A";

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
          backgroundColor: CREAM,
          backgroundImage: `linear-gradient(to right, ${GRID} 1px, transparent 1px), linear-gradient(to bottom, ${GRID} 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
          color: INK,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: INK,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ width: 14, height: 14, borderRadius: 999, background: ORANGE }} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 3 }}>DHRUVIK</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: -3,
              maxWidth: 1040,
            }}
          >
            <span>Too many tools, too much manual work. We build the one AI system that&nbsp;</span>
            <span style={{ color: ORANGE }}>runs it.</span>
          </div>
          <div style={{ fontSize: 30, color: MUTED, maxWidth: 900 }}>
            Automate · Build · Create. Automations, apps, websites and AI content, built by a Mumbai studio.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: INK,
              color: CREAM,
              borderRadius: 999,
              padding: "12px 22px",
              fontSize: 24,
            }}
          >
            <div style={{ width: 10, height: 10, borderRadius: 999, background: ORANGE }} />
            <span>dhruvik.co.in</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: STAGE,
              borderRadius: 14,
              padding: "14px 18px",
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 999, background: "#FF5F57" }} />
            <div style={{ width: 12, height: 12, borderRadius: 999, background: "#FEBC2E" }} />
            <div style={{ width: 12, height: 12, borderRadius: 999, background: "#28C840" }} />
            <span style={{ marginLeft: 10, color: "#4ADE80", fontSize: 22, fontFamily: "monospace" }}>
              Mumbai, working globally
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
