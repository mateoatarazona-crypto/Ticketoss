import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;
  const url = new URL(request.url);
  const eventResponse = await fetch(`${url.origin}/api/event/${slug}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 300 },
  });

  if (!eventResponse.ok) {
    return new ImageResponse(
      (
        <div
          style={{
            fontSize: 64,
            background: "linear-gradient(135deg, #312e81, #1e1b4b)",
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontFamily: "Geist, sans-serif",
          }}
        >
          Ticketoss Event
        </div>
      ),
      size
    );
  }

  const { event } = (await eventResponse.json()) as {
    event: {
      title: string;
      description: string;
      coverUrl: string | null;
      tags: string[];
      organizer: { name: string };
      startAt: string;
    };
  };

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: event.coverUrl
            ? `linear-gradient(180deg, rgba(18,24,40,0.4), rgba(18,24,40,0.9)), url(${event.coverUrl})`
            : "linear-gradient(135deg, #4338ca, #1e3a8a)",
          backgroundSize: "cover",
          padding: "64px",
          color: "white",
          fontFamily: "Geist, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 32, fontWeight: 600 }}>Ticketoss</span>
          <span style={{ fontSize: 24, opacity: 0.8 }}>{event.organizer.name}</span>
        </div>
        <div>
          <p style={{ fontSize: 24, opacity: 0.9 }}>
            {new Date(event.startAt).toLocaleString("en", {
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
          <h1 style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1, margin: "16px 0" }}>
            {event.title}
          </h1>
          <p style={{ fontSize: 28, maxWidth: "80%", opacity: 0.85 }}>
            {event.description.length > 150
              ? `${event.description.slice(0, 147)}…`
              : event.description}
          </p>
          <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
            {event.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: 20,
                  padding: "8px 18px",
                  borderRadius: 9999,
                  background: "rgba(255,255,255,0.18)",
                  backdropFilter: "blur(12px)",
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
    size
  );
}
