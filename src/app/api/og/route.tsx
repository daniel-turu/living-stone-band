import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import {
  formatShareDate,
  formatShareTime,
  getAnnouncementById,
  getCalendarTaskById,
  getCalendarTasksByDate,
  getWorshipVideoById,
} from "@/lib/share-data";

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type") || "brand";
  const id = request.nextUrl.searchParams.get("id") || "";
  const date = request.nextUrl.searchParams.get("date") || "";

  let badge = "LIVING STONE WORSHIP TEAM";
  let title = "Living Stone Worship Team";
  let subtitle = "Church Band & Worship Ministry";
  let lines: string[] = [];
  let footer = "Tap to open inside the Living Stone App";

  try {
    if (type === "announcement" && id) {
      const ann = await getAnnouncementById(id);
      if (ann) {
        badge = `${ann.priority.toUpperCase()} ANNOUNCEMENT`;
        title = ann.title;
        subtitle = `Posted by ${ann.authorName} • ${new Date(ann.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
        lines = ann.content
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 5);
      }
    } else if (type === "event" && id) {
      const task = await getCalendarTaskById(id);
      if (task) {
        const timeLabel = formatShareTime(task.time);
        badge = "UPCOMING SERVICE / TASK";
        title = task.title;
        subtitle = `${formatShareDate(task.date)}${timeLabel ? ` • ${timeLabel}` : ""}`;
        lines = task.slots
          .filter((s) => s.ministers.length > 0)
          .slice(0, 5)
          .map(
            (s) =>
              `${s.category}: ${s.ministers.map((m) => m.name).join(", ")}${s.notes ? ` (${s.notes})` : ""}`
          );
      }
    } else if (type === "day" && date) {
      const tasks = await getCalendarTasksByDate(date);
      badge = "DAY WORSHIP ROSTER";
      title = formatShareDate(date);
      subtitle = `${tasks.length} scheduled ${tasks.length === 1 ? "service" : "services"}`;
      lines = tasks.slice(0, 4).map((t) => {
        const timeLabel = formatShareTime(t.time);
        const mins = t.slots
          .filter((s) => s.ministers.length > 0)
          .map((s) => `${s.category}: ${s.ministers.map((m) => m.name).join(", ")}`)
          .join(" | ");
        return `${t.title}${timeLabel ? ` (${timeLabel})` : ""}: ${mins}`;
      });
    } else if (type === "video" && id) {
      const video = await getWorshipVideoById(id);
      if (video) {
        badge = `${video.category.toUpperCase()} VIDEO`;
        title = video.title;
        subtitle = `${formatShareDate(video.date)}${video.serviceTitle ? ` • ${video.serviceTitle}` : ""}`;
        const singerList =
          video.singers.length > 0
            ? `Ministers: ${video.singers.map((s) => s.name).join(", ")}`
            : "Living Stone Worship Team Video";
        lines = [
          singerList,
          ...(video.notes ? [video.notes] : []),
        ];
      }
    }
  } catch {
    footer = "Living Stone Worship Team";
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0D0E73 0%, #060814 68%, #57061E 100%)",
          color: "#FFFFFF",
          padding: "52px 60px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Row: Brand & Badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#0D0E73",
                border: "2px solid rgba(255,255,255,0.28)",
                borderRadius: "16px",
                padding: "10px 18px",
                fontSize: "20px",
                fontWeight: 900,
                letterSpacing: "1px",
              }}
            >
              LIVING STONE
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "18px",
                color: "#CBD5E1",
                fontWeight: 700,
              }}
            >
              WORSHIP TEAM
            </div>
          </div>

          <div
            style={{
              display: "flex",
              backgroundColor: "rgba(80, 105, 247, 0.25)",
              border: "1px solid rgba(150, 165, 255, 0.5)",
              color: "#DCE1FF",
              borderRadius: "999px",
              padding: "8px 20px",
              fontSize: "16px",
              fontWeight: 800,
              letterSpacing: "1px",
            }}
          >
            {badge}
          </div>
        </div>

        {/* Center Content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            marginTop: "12px",
            marginBottom: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "48px",
              fontWeight: 900,
              lineHeight: 1.15,
              color: "#FFFFFF",
            }}
          >
            {title.length > 64 ? `${title.slice(0, 61)}...` : title}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "24px",
              fontWeight: 600,
              color: "#96A5FF",
            }}
          >
            {subtitle}
          </div>

          {lines.length > 0 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                marginTop: "12px",
                padding: "22px 26px",
                borderRadius: "20px",
                backgroundColor: "rgba(11, 14, 36, 0.85)",
                border: "1px solid rgba(61, 74, 158, 0.7)",
              }}
            >
              {lines.map((line, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    fontSize: "22px",
                    lineHeight: 1.35,
                    color: "#E2E8F0",
                  }}
                >
                  {line.length > 96 ? `${line.slice(0, 93)}...` : line}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: "18px",
            fontSize: "18px",
            color: "#94A3B8",
            fontWeight: 600,
          }}
        >
          <div style={{ display: "flex" }}>{footer}</div>
          <div style={{ display: "flex", color: "#34D399" }}>
            Click link to view in app →
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
