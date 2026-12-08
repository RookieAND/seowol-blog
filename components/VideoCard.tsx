import type { Video } from '@/lib/youtube';
import { youtubeWatchUrl } from '@/lib/youtube';

export default function VideoCard({
  video,
  playLabel,
  small = false,
}: {
  video: Video;
  playLabel: string;
  small?: boolean;
}) {
  return (
    <a
      className={`card${small ? ' small' : ''}`}
      href={youtubeWatchUrl(video.id)}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="card-thumb">
        {video.thumbnail && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={video.thumbnail} alt={video.title} loading="lazy" />
        )}
      </div>
      <div className="card-body">
        <span className="card-title">{video.title}</span>
        <span className="card-play">{playLabel}</span>
      </div>
    </a>
  );
}
