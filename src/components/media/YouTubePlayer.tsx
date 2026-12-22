import { buildYouTubeEmbedUrl } from "@/lib/youtube";
import type { YouTubeVideo } from "@/types/media";

interface YouTubePlayerProps {
  video: YouTubeVideo;
}

export function YouTubePlayer({ video }: YouTubePlayerProps) {
  let embedUrl: string | null = null;
  try {
    embedUrl = buildYouTubeEmbedUrl(video.videoId);
  } catch {
    embedUrl = null;
  }

  if (!embedUrl) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-surface-subtle p-6 text-center text-sm text-ink-muted">
        Video is currently unavailable for embedding.
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-surface-subtle">
      <iframe
        src={embedUrl}
        title={video.title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        className="h-full w-full border-0"
      />
    </div>
  );
}
