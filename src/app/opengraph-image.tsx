import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/metadata";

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
          padding: "56px",
          background:
            "linear-gradient(135deg, #241204, #7c2d12 55%, #f59e0b)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
          }}
        >
          <div
            style={{
              width: "84px",
              height: "84px",
              borderRadius: "24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255,255,255,0.12)",
              fontSize: "34px",
              fontWeight: 800,
            }}
          >
            ME
          </div>
          <div style={{ fontSize: "30px", fontWeight: 700 }}>{siteConfig.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "66px", lineHeight: 1.05, fontWeight: 800, maxWidth: "900px" }}>

            Bo‘lajak o‘qituvchilar uchun inklyuziv STEAM muhit
          </div>
          <div style={{ fontSize: "28px", lineHeight: 1.4, color: "rgba(255,255,255,0.82)", maxWidth: "920px" }}>
            Kurslar, modullar, testlar, topshiriqlar, portfolio, hisobotlar va AI yordamchi bilan InkluSteam.uz.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
