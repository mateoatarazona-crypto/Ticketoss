import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function DefaultOg() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "linear-gradient(135deg, #312e81, #1d4ed8)",
          color: "white",
          fontFamily: "Geist, sans-serif",
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 700 }}>Ticketoss</div>
        <p style={{ fontSize: 28, marginTop: 24, maxWidth: "70%", textAlign: "center", opacity: 0.9 }}>
          Discover curated events, organizers and instant Stripe checkout experiences.
        </p>
      </div>
    ),
    size
  );
}
