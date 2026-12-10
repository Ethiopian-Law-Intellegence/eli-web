import { ImageResponse } from "next/og";

export const alt = "Seber AI | Ethiopian Legal Research";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#ffffff",
          padding: "72px 84px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          borderTop: "10px solid #0d9488",
        }}
      >
        {/* Top brand mark */}
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              backgroundColor: "#1C2429",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="34" height="34" viewBox="0 0 64 64">
              <path
                d="M 24.50 8.00 L 53.00 8.00 L 44.00 17.00 L 24.50 17.00 A 3.00 3.00 0 0 0 23.19 22.70 L 44.76 33.21 A 12.00 12.00 0 0 1 39.50 56.00 L 11.00 56.00 L 20.00 47.00 L 39.50 47.00 A 3.00 3.00 0 0 0 40.81 41.30 L 19.24 30.79 A 12.00 12.00 0 0 1 24.50 8.00 Z"
                fill="#FFFFFF"
              />
            </svg>
          </div>
          <span
            style={{
              fontSize: "34px",
              fontWeight: 700,
              color: "#111827",
              letterSpacing: "-0.02em",
            }}
          >
            Seber AI
          </span>
        </div>

        {/* Main headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "60px",
              fontWeight: 700,
              color: "#111827",
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
            }}
          >
            <span>Ethiopian Legal Research,</span>
            <span>Grounded in Official Law.</span>
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#4b5563",
              lineHeight: 1.45,
              maxWidth: "920px",
            }}
          >
            Search Federal Negarit Gazeta proclamations, directives, and
            Supreme Court Cassation decisions in Amharic and English with
            verified PDF citations.
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #e5e7eb",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#0f766e",
            fontWeight: 600,
          }}
        >
          <span>seberai.com</span>
          <span style={{ color: "#6b7280", fontWeight: 500 }}>
            Amharic &amp; English · Verified Citations
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
