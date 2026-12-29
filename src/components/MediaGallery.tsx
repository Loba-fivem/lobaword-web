"use client";

import { useState, type SyntheticEvent } from "react";
import type { TebexPackage } from "@/lib/tebex/types";

type MediaItem = NonNullable<TebexPackage["media"]>[number];

type Props = {
  name: string;
  image: string;
  media?: MediaItem[];
};

function getYouTubeVideoId(url: string) {
  try {
    const videoUrl = new URL(url);
    const host = videoUrl.hostname.startsWith("www.")
      ? videoUrl.hostname.slice(4)
      : videoUrl.hostname;
    const pathSegments = videoUrl.pathname.split("/").filter(Boolean);

    if (!["youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be", "youtube-nocookie.com"].includes(host)) {
      return null;
    }

    const id = host === "youtu.be"
      ? pathSegments[0]
      : videoUrl.searchParams.get("v") || (["embed", "shorts", "live", "v"].includes(pathSegments[0]) ? pathSegments[1] : null);

    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

function getVideoPosterUrl(url: string) {
  const videoId = getYouTubeVideoId(url);
  return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;
}

function getVideoEmbedUrl(url: string, autoplay = false) {
  const youtubeId = getYouTubeVideoId(url);
  if (youtubeId) {
    return `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0${autoplay ? "&autoplay=1" : ""}`;
  }

  try {
    const videoUrl = new URL(url);
    const host = videoUrl.hostname.startsWith("www.")
      ? videoUrl.hostname.slice(4)
      : videoUrl.hostname;
    const pathSegments = videoUrl.pathname.split("/").filter(Boolean);

    if (["vimeo.com", "player.vimeo.com"].includes(host)) {
      const id = pathSegments[0] === "video" ? pathSegments[1] : pathSegments[0];
      const isNumericId = id && [...id].every((digit) => digit >= "0" && digit <= "9");
      if (!isNumericId) return null;
      const hash = videoUrl.searchParams.get("h");
      const baseUrl = `https://player.vimeo.com/video/${id}${hash ? `?h=${encodeURIComponent(hash)}` : ""}`;
      return autoplay ? `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}autoplay=1` : baseUrl;
    }
  } catch {
    return null;
  }

  return null;
}

export function MediaGallery({ name, image, media = [] }: Props) {
  const gallery = media.length ? media : [{ type: "image" as const, name: null, url: image, featured: true, primary: true }];
  const firstVideoIndex = gallery.findIndex((item) => item.type === "video");
  const featuredIndex = gallery.findIndex((item) => item.primary || item.featured);
  const initial = firstVideoIndex >= 0 ? firstVideoIndex : Math.max(0, featuredIndex);
  const [activeIndex, setActiveIndex] = useState(initial);
  const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);
  const active = gallery[activeIndex] ?? gallery[0];
  const videoEmbedUrl = active.type === "video" ? getVideoEmbedUrl(active.url, true) : null;
  const fallbackPoster = gallery.find((item) => item.type === "image")?.url || image;
  const activePoster = active.type === "video"
    ? getVideoPosterUrl(active.url) || fallbackPoster
    : null;
  const isPlaying = active.type === "video" && playingVideoUrl === active.url;

  function useFallbackPoster(event: SyntheticEvent<HTMLImageElement>) {
    if (event.currentTarget.dataset.fallbackApplied === "true" || !fallbackPoster) return;
    event.currentTarget.dataset.fallbackApplied = "true";
    event.currentTarget.src = fallbackPoster;
  }

  return (
    <div className="product-gallery">
      <div className="product-gallery-main">
        {active.type === "video" ? (
          isPlaying ? (
            videoEmbedUrl ? (
              <iframe
                src={videoEmbedUrl}
                title={`${name}: ${active.name || "vista previa"}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <video
                src={active.url}
                controls
                autoPlay
                playsInline
                preload="metadata"
                poster={activePoster ?? undefined}
                aria-label={`${name}: ${active.name || "vista previa"}`}
              >
                Tu navegador no puede reproducir este vídeo.
              </video>
            )
          ) : (
            <button
              type="button"
              className="video-poster"
              onClick={() => setPlayingVideoUrl(active.url)}
              aria-label={`Reproducir ${name}: ${active.name || "vista previa"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={activePoster ?? fallbackPoster} alt="" onError={useFallbackPoster} />
              <span className="video-poster-play" aria-hidden="true">▶</span>
            </button>
          )
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={active.url} alt={active.name || name} />
        )}
      </div>
      {gallery.length > 1 ? (
        <div className="product-gallery-thumbs" aria-label="Galería multimedia del producto">
          {gallery.map((item, index) => (
            <button
              key={`${item.url}-${index}`}
              type="button"
              className={`product-gallery-thumb${index === activeIndex ? " is-active" : ""}`}
              onClick={() => {
                setActiveIndex(index);
                setPlayingVideoUrl(null);
              }}
              aria-label={`Ver ${item.name || (item.type === "video" ? "vídeo" : `imagen ${index + 1}`)}`}
              aria-pressed={index === activeIndex}
            >
              {item.type === "video" ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={getVideoPosterUrl(item.url) ?? fallbackPoster} alt="" onError={useFallbackPoster} />
                  <span className="video-thumb" aria-hidden="true">▶</span>
                </>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.url} alt="" />
              )}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
