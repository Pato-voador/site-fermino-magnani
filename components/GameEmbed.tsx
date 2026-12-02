"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";

export default function GameEmbed() {
  const gameView = useRef<HTMLDivElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);

  function closeFullscreen() {
    setExpanded(false);
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    openButton.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setExpanded(false);
        openButton.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFullscreen();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);

  async function openFullscreen() {
    setExpanded(true);
    try {
      await gameView.current?.requestFullscreen?.();
    } catch {
      // Keep the game expanded in the viewport when native fullscreen is unavailable.
    }
  }

  return <>
    <div className="game-page-toolbar">
      <a className="text-link" href="/">Voltar ao site</a>
      <button ref={openButton} className="game-fullscreen-button" type="button" onClick={openFullscreen}>
        <Maximize2 size={18} aria-hidden="true" />Tela cheia
      </button>
    </div>
    <div ref={gameView} className={`game-page-frame${expanded ? " is-expanded" : ""}`} role={expanded ? "dialog" : undefined} aria-modal={expanded ? true : undefined} aria-label={expanded ? "Hora do Lanche em tela cheia" : undefined}>
      {expanded && <div className="game-fullscreen-bar">
        <span>Hora do Lanche!</span>
        <button ref={closeButton} type="button" onClick={closeFullscreen}><Minimize2 size={16} aria-hidden="true" />Sair da tela cheia</button>
      </div>}
      <iframe src="/jogos/hora-do-lanche/index.html?v=9-difficulty" title="Jogo Hora do Lanche!" allow="fullscreen" allowFullScreen />
    </div>
  </>;
}
