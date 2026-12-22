const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export function isValidYouTubeId(videoId: string): boolean {
  return YOUTUBE_ID_REGEX.test(videoId);
}

/**
 * Extracts an 11-character YouTube video ID from either a raw ID
 * or a standard/short/embed YouTube URL.
 */
export function extractYouTubeVideoId(idOrUrl: string): string {
  const trimmed = idOrUrl.trim();
  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const vParam = url.searchParams.get("v");
    if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
      return vParam;
    }

    const segments = url.pathname.split("/").filter(Boolean);
    const candidate = segments[segments.length - 1];
    if (candidate && YOUTUBE_ID_REGEX.test(candidate)) {
      return candidate;
    }
  } catch {
    // Fall through to error
  }

  throw new Error(`Invalid YouTube video ID or URL: "${idOrUrl}"`);
}

export function buildYouTubeEmbedUrl(
  idOrUrl: string,
  options: { autoplay?: boolean } = {}
): string {
  const videoId = extractYouTubeVideoId(idOrUrl);

  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });

  if (options.autoplay) {
    params.set("autoplay", "1");
  }

  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

export function getYouTubePosterUrl(
  idOrUrl: string,
  quality: "maxresdefault" | "hqdefault" = "maxresdefault"
): string {
  const videoId = extractYouTubeVideoId(idOrUrl);
  return `https://i.ytimg.com/vi/${videoId}/${quality}.jpg`;
}
