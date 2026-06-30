function getYoutubeEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}` : url;
    }
    if (parsed.hostname.includes('youtu.be')) {
      return `https://www.youtube.com/embed/${parsed.pathname.replace('/', '')}`;
    }
  } catch {
    return url;
  }

  return url;
}

export function MediaBlock({ imageUrl, videoUrl }: { imageUrl?: string | null; videoUrl?: string | null }) {
  if (!imageUrl && !videoUrl) {
    return <div className="article-media-placeholder">FIGURE / IMAGE OR VIDEO</div>;
  }

  return (
    <figure className="article-media">
      {imageUrl && <img src={imageUrl} alt="" className="article-image" />}
      {videoUrl &&
        (videoUrl.match(/\.(mp4|webm|ogg|ogv)(\?.*)?$/i) ? (
          <video className="article-video" controls src={videoUrl} />
        ) : (
          <iframe className="article-video" src={getYoutubeEmbedUrl(videoUrl)} title="Video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        ))}
    </figure>
  );
}
