import { ImageResponse } from "next/og";

export const alt = "A Special Birthday Surprise";
export const size = { width: 1200, height: 630 };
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
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #fdf6f0 0%, #fce7f3 50%, #f3e8ff 100%)",
          fontFamily: "sans-serif",
          padding: 48
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(255, 255, 255, 0.94)",
            border: "4px solid #fbcfe8",
            borderRadius: 40,
            padding: "56px 72px"
          }}
        >
          <svg width="72" height="72" viewBox="0 0 24 24" fill="#e56b81" style={{ marginBottom: 18 }}>
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <div
            style={{
              fontSize: 52,
              fontWeight: 700,
              color: "#38282e",
              textAlign: "center",
              marginBottom: 14
            }}
          >
            A Special Birthday Surprise
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#e56b81",
              textAlign: "center"
            }}
          >
            Tap to break the wax seal &amp; unwrap your gift
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
