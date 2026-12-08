import type { Video } from '@/lib/youtube';
import { youtubeWatchUrl } from '@/lib/youtube';

// 트랙을 두 번 이어 붙여 끊김 없이 흐르게 한다 (CSS translateX -50%).
export default function LatestStrip({ videos }: { videos: Video[] }) {
  const loop = [...videos, ...videos];
  return (
    <div className="strip" aria-label="latest videos">
      <div className="strip-track">
        {loop.map((v, i) => (
          <a
            key={`${v.id}-${i}`}
            className="strip-item"
            href={youtubeWatchUrl(v.id)}
            target="_blank"
            rel="noopener noreferrer"
            aria-hidden={i >= videos.length}
            tabIndex={i >= videos.length ? -1 : 0}
            title={v.title}
          >
            {v.thumbnail && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={v.thumbnail} alt={v.title} loading="lazy" />
            )}
          </a>
        ))}
      </div>
    </div>
  );
}
