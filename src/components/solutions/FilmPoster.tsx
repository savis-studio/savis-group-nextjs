"use client";

import { useRef, useState } from "react";

/** The poster button of the "Watch" band under the hero (white play disc, caption bottom left). The film is requested only when the visitor presses play. */
export function FilmPoster({ src, poster, caption }: { src: string; poster?: string; caption: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <div className="fv-box">
      <video ref={video} playsInline preload="none" poster={poster} controls={playing} src={src} aria-label={caption} onEnded={() => setPlaying(false)} />
      {!playing && (
        <button
          type="button"
          className="fv-btn"
          aria-label={`Play: ${caption}`}
          style={poster ? { backgroundImage: `url('${poster}')` } : undefined}
          onClick={() => { setPlaying(true); void video.current?.play(); }}
        >
          <i aria-hidden="true" />
          <em>▶ {caption}</em>
        </button>
      )}
    </div>
  );
}
