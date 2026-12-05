import { ImageResponse } from "next/og";

export const alt = "Exeryze — Listening Room & AI/ML Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          backgroundColor: "#13151c",
          backgroundImage:
            "radial-gradient(circle at 86% 14%, rgba(142, 170, 245, 0.22), transparent 46%), radial-gradient(circle at 12% 88%, rgba(217, 185, 119, 0.16), transparent 44%)",
          color: "#dfe4f1",
          padding: "48px 56px",
          fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            borderRadius: 24,
            border: "1px solid rgba(223, 228, 241, 0.14)",
            backgroundColor: "#1b1e28",
            padding: "42px 48px",
          }}
        >
          {/* Top identity row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              {/* Blue Moon Weed 5-petal emblem */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 38,
                  height: 38,
                  borderRadius: 9999,
                  border: "1.5px solid rgba(142, 170, 245, 0.45)",
                  backgroundColor: "#252936",
                }}
              >
                <svg width="24" height="24" viewBox="0 0 64 64">
                  <path
                    d="M32 32 C24 24 23 11 32 5 C41 11 40 24 32 32 Z"
                    fill="#8fb0f5"
                  />
                  <path
                    d="M32 32 C24 24 23 11 32 5 C41 11 40 24 32 32 Z"
                    fill="#8fb0f5"
                    transform="rotate(72 32 32)"
                  />
                  <path
                    d="M32 32 C24 24 23 11 32 5 C41 11 40 24 32 32 Z"
                    fill="#8fb0f5"
                    transform="rotate(144 32 32)"
                  />
                  <path
                    d="M32 32 C24 24 23 11 32 5 C41 11 40 24 32 32 Z"
                    fill="#8fb0f5"
                    transform="rotate(216 32 32)"
                  />
                  <path
                    d="M32 32 C24 24 23 11 32 5 C41 11 40 24 32 32 Z"
                    fill="#8fb0f5"
                    transform="rotate(288 32 32)"
                  />
                  <circle cx="32" cy="32" r="5" fill="#d9b977" />
                </svg>
              </div>
              <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em" }}>
                Exeryze
              </span>
              <span
                style={{
                  fontSize: 16,
                  color: "#d9b977",
                  padding: "4px 12px",
                  borderRadius: 9999,
                  border: "1px solid rgba(217, 185, 119, 0.35)",
                  backgroundColor: "rgba(217, 185, 119, 0.1)",
                }}
              >
                Listening Room · AI/ML
              </span>
            </div>

            <span
              style={{
                fontSize: 16,
                color: "#8eaaf5",
                fontFamily: "ui-monospace, SFMono-Regular, monospace",
              }}
            >
              EX-01 · EX-02
            </span>
          </div>

          {/* Center Headline & Summary */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                fontSize: 50,
                lineHeight: 1.1,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: "#dfe4f1",
              }}
            >
              Grounded RAG agents and verified Document AI pipelines.
            </div>
            <div style={{ fontSize: 22, lineHeight: 1.4, color: "#939bb2" }}>
              helpdesk-agent (BM25 + Qdrant RRF + stdio MCP) &amp; docextract (RapidOCR + Decimal rules + [0, 1] bbox grounding).
            </div>
          </div>

          {/* Bottom Metric Tiles */}
          <div style={{ display: "flex", gap: 16 }}>
            {[
              { value: "100.0%", label: "Hit@4 (hybrid_rerank)", accent: "#8eaaf5" },
              { value: "0.966", label: "Hybrid Rerank MRR", accent: "#d9b977" },
              { value: "99.1%", label: "Bbox Grounding", accent: "#64be9a" },
              { value: "135", label: "Automated Tests", accent: "#dfe4f1" },
            ].map((tile) => (
              <div
                key={tile.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  padding: "16px 20px",
                  borderRadius: 14,
                  border: "1px solid rgba(223, 228, 241, 0.1)",
                  backgroundColor: "#141720",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontSize: 30,
                    fontWeight: 600,
                    color: tile.accent,
                    fontFamily: "ui-monospace, SFMono-Regular, monospace",
                  }}
                >
                  {tile.value}
                </span>
                <span style={{ fontSize: 15, color: "#939bb2" }}>{tile.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
