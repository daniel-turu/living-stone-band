const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts an 11-character YouTube video ID from standard watch, youtu.be,
 * shorts, live, or embed URLs (or returns a raw 11-char ID if valid).
 */
export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const url = new URL(withProtocol);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const seg = url.pathname.split("/").filter(Boolean)[0] || "";
      return YOUTUBE_ID_REGEX.test(seg) ? seg : null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const vParam = url.searchParams.get("v");
      if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
        return vParam;
      }

      const parts = url.pathname.split("/").filter(Boolean);
      if (
        parts.length >= 2 &&
        (parts[0] === "shorts" ||
          parts[0] === "live" ||
          parts[0] === "embed" ||
          parts[0] === "v")
      ) {
        return YOUTUBE_ID_REGEX.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function getYouTubeWatchUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

export function getYouTubeThumbnailUrl(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}

export function getYouTubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`;
}

/**
 * Resolves the best available YouTube thumbnail for Open Graph / WhatsApp link previews.
 * Uses 1280x720 maxresdefault when available and falls back to guaranteed 480x360 hqdefault.
 */
export async function resolveYouTubeOgThumbnail(
  youtubeId: string
): Promise<{ url: string; width: number; height: number }> {
  const maxResUrl = `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`;
  try {
    const res = await fetch(maxResUrl, {
      method: "HEAD",
      signal: AbortSignal.timeout(1500),
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      return { url: maxResUrl, width: 1280, height: 720 };
    }
  } catch {
    // Fall back to hqdefault below
  }

  return {
    url: getYouTubeThumbnailUrl(youtubeId),
    width: 480,
    height: 360,
  };
}
