import { useVideoPlayer } from '@/store/useVideoPlayer';
import { YoutubeFloater } from './YoutubeFloater';

/** The video a battle name started; playing another replaces it. Mounted once, in Layout. */
export function PlayingVideo() {
  const video = useVideoPlayer((state) => state.video);
  const close = useVideoPlayer((state) => state.close);

  if (!video) return null;

  return (
    <YoutubeFloater title={video.title} closeLabel="Close video" onClose={close}>
      <iframe
        key={video.videoId}
        src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1`}
        title={video.title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    </YoutubeFloater>
  );
}
