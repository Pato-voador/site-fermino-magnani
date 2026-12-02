"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";

const videoUrl = "/videos/conheca-o-lar.mp4";

function formatTime(seconds: number) {
  const wholeSeconds = Math.floor(seconds);
  return `${Math.floor(wholeSeconds / 60)}:${String(wholeSeconds % 60).padStart(2, "0")}`;
}

export default function InstitutionalVideo() {
  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      setPlaying(!video.paused && !video.ended);
      setMuted(video.muted);
      setVolume(video.volume);
      setCurrentTime(video.currentTime);
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    }
    setEnhanced(true);
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === playerRef.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [expanded]);

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      return;
    }
    setError("");
    try {
      await video.play();
    } catch (failure) {
      if (!(failure instanceof DOMException && failure.name === "AbortError")) {
        setError("Não foi possível reproduzir o vídeo.");
      }
    }
  }

  async function toggleFullscreen() {
    const player = playerRef.current;
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!player || !video) return;
    if (expanded) {
      setExpanded(false);
      return;
    }
    try {
      if (document.fullscreenElement === player) await document.exitFullscreen();
      else if (document.fullscreenEnabled && player.requestFullscreen) await player.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else setExpanded(true);
    } catch {
      if (!document.fullscreenElement) setExpanded(true);
    }
  }

  const PlayIcon = playing ? Pause : Play;
  const silent = muted || volume === 0;
  const SoundIcon = silent ? VolumeX : Volume2;
  const enlarged = fullscreen || expanded;
  const FullscreenIcon = enlarged ? Minimize : Maximize;
  const fullscreenLabel = enlarged ? "Sair da tela cheia" : "Abrir vídeo em tela cheia";
  const playbackLabel = playing ? "Pausar vídeo" : "Reproduzir vídeo";

  return (
    <div ref={playerRef} className={`wrap lar-banner lar-banner-institucional institutional-player${expanded ? " is-expanded" : ""}`}>
      <div className="institutional-player-screen">
        <video
          ref={videoRef}
          className="lar-institutional-video"
          aria-label="Conheça o Lar da Criança Fermino Magnani"
          width={1280}
          height={720}
          controls={!enhanced}
          playsInline
          preload="metadata"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onVolumeChange={event => {
            setMuted(event.currentTarget.muted);
            setVolume(event.currentTarget.volume);
          }}
          onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime)}
          onDurationChange={event => {
            const seconds = event.currentTarget.duration;
            setDuration(Number.isFinite(seconds) ? seconds : 0);
          }}
          onError={() => setError("Não foi possível carregar o vídeo.")}
          src={videoUrl}
        >
          <a href={videoUrl}>Abrir o vídeo institucional</a>
        </video>
      </div>
      {enhanced && (
        <div className="institutional-player-controls" role="group" aria-label="Controles do vídeo">
          <button className="institutional-player-button institutional-player-play" type="button" aria-label={playbackLabel} title={playbackLabel} onClick={togglePlayback}>
            <PlayIcon size={20} fill="currentColor" aria-hidden="true" />
          </button>
          <span className="institutional-player-time">{formatTime(currentTime)} / {duration ? formatTime(duration) : "–:–"}</span>
          <input
            type="range"
            className="institutional-player-progress"
            aria-label="Posição no vídeo"
            aria-valuetext={`${formatTime(currentTime)} de ${formatTime(duration)}`}
            style={{ "--video-progress": duration ? `${(currentTime / duration) * 100}%` : "0%" } as React.CSSProperties}
            min={0}
            max={duration || 1}
            step={0.1}
            value={currentTime}
            disabled={!duration}
            onChange={event => {
              if (!videoRef.current) return;
              const seconds = event.currentTarget.valueAsNumber;
              videoRef.current.currentTime = seconds;
              setCurrentTime(seconds);
            }}
          />
          <div className="institutional-player-audio">
            <button className="institutional-player-button" type="button" aria-label={silent ? "Ativar som" : "Silenciar vídeo"} title={silent ? "Ativar som" : "Silenciar vídeo"} onClick={() => {
              const video = videoRef.current;
              if (!video) return;
              if (video.volume === 0) video.volume = 1;
              video.muted = !silent;
            }}>
              <SoundIcon size={20} aria-hidden="true" />
            </button>
            <input
              type="range"
              className="institutional-player-progress institutional-player-volume"
              aria-label="Volume do vídeo"
              aria-valuetext={`${Math.round((muted ? 0 : volume) * 100)}%`}
              style={{ "--video-progress": `${(muted ? 0 : volume) * 100}%` } as React.CSSProperties}
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={event => {
                const video = videoRef.current;
                if (!video) return;
                video.volume = event.currentTarget.valueAsNumber;
                video.muted = false;
              }}
            />
          </div>
          <button className="institutional-player-button" type="button" aria-label={fullscreenLabel} title={fullscreenLabel} onClick={toggleFullscreen}>
            <FullscreenIcon size={19} aria-hidden="true" />
          </button>
          {error && <p className="institutional-player-error" role="status">{error} <a href={videoUrl}>Abrir vídeo</a></p>}
        </div>
      )}
    </div>
  );
}
