import { ImageResponse } from "next/og";

export const alt = "Exeryze — AI/ML Engineer Portfolio";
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
          backgroundColor: "#090a0d",
          backgroundImage:
            "radial-gradient(circle at 86% 14%, rgba(122, 184, 214, 0.22), transparent 46%), radial-gradient(circle at 12% 88%, rgba(201, 166, 107, 0.16), transparent 44%)",
          color: "#f3f1ea",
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
            border: "1px solid rgba(255, 255, 255, 0.15)",
            backgroundColor: "#14161c",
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
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 32,
                  height: 32,
                  borderRadius: 9999,
                  border: "2px solid #c9a66b",
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 9999,
                    backgroundColor: "#7ab8d6",
                  }}
                />
              </div>
              <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em" }}>
                Exeryze
              </span>
              <span
                style={{
                  fontSize: 16,
                  color: "#c9a66b",
                  padding: "4px 12px",
                  borderRadius: 9999,
                  border: "1px solid rgba(201, 166, 107, 0.35)",
                  backgroundColor: "rgba(201, 166, 107, 0.1)",
                }}
              >
                AI/ML Engineer
              </span>
            </div>

            <span
              style={{
                fontSize: 16,
                color: "#7ab8d6",
                fontFamily: "ui-monospace, SFMono-Regular, monospace",
              }}
            >
              helpdesk-agent · docextract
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
                color: "#f3f1ea",
              }}
            >
              Grounded RAG agents and verified Document AI pipelines.
            </div>
            <div style={{ fontSize: 22, lineHeight: 1.4, color: "#9498a1" }}>
              Hybrid BM25 + Qdrant RRF (k=60), stdio MCP tools, exact Decimal repair loops, and normalized [0, 1] bbox grounding.
            </div>
          </div>

          {/* Bottom Metric Tiles */}
          <div style={{ display: "flex", gap: 16 }}>
            {[
              { value: "100.0%", label: "Hit@4 (hybrid_rerank)", accent: "#7ab8d6" },
              { value: "0.966", label: "Hybrid Rerank MRR", accent: "#c9a66b" },
              { value: "99.1%", label: "Bbox Grounding", accent: "#5fb894" },
              { value: "135", label: "Automated Tests", accent: "#f3f1ea" },
            ].map((tile) => (
              <div
                key={tile.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  padding: "16px 20px",
                  borderRadius: 14,
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  backgroundColor: "#0e1015",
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
                <span style={{ fontSize: 15, color: "#9498a1" }}>{tile.label}</span>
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
