"use client";

import { useRef, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import CinematicThemeSwitcher from "@/components/ui/cinematic-theme-switcher";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { scrollToSection } from "@/components/SiteMotion";
import { lar } from "@/lib/lar";

const sections = [
  ["Nossa história", "sobre"], ["Galeria", "galeria"], ["Podcast", "podcast"],
  ["Como ajudar", "doar"], ["Empresas", "empresas"], ["Eventos", "eventos"],
  ["Transparência", "transparencia"], ["Contato", "contato"],
];

export default function SiteHeader({ home = false, motionEnabled = true }: {
  home?: boolean;
  motionEnabled?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuDestination = useRef<string | null>(null);

  return <header className="site-header">
    <div className="header-inner">
      <a href={home ? "#inicio" : "/"} className="brand" aria-label="Lar da Criança Fermino Magnani — início">
        <img src="/images/logo-lar.jpg" alt="" width="56" height="56" />
        <span>Lar da Criança<strong>Fermino Magnani</strong></span>
      </a>
      <div className="header-actions">
        <InteractiveHoverButton className="header-donate" href={home ? "#doar" : "/#doar"}>Quero ajudar</InteractiveHoverButton>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <button className="menu-toggle" aria-label="Abrir menu de navegação"><span>Menu</span><Menu size={21} aria-hidden="true" /></button>
          </SheetTrigger>
          <SheetContent className="lar-sheet" showCloseButton={false} aria-describedby={undefined}
            onCloseAutoFocus={event => {
              const destination = menuDestination.current;
              if (!destination) return;
              event.preventDefault();
              menuDestination.current = null;
              requestAnimationFrame(() => {
                if (destination.startsWith("/")) window.location.assign(destination);
                else scrollToSection(destination, motionEnabled);
              });
            }}>
            <SheetClose asChild><button className="close-button" aria-label="Fechar menu"><X size={22} /></button></SheetClose>
            <SheetHeader><p className="eyebrow">Lar da Criança</p><SheetTitle>Conheça o Lar.</SheetTitle></SheetHeader>
            <nav aria-label="Navegação principal">
              {sections.map(([label, id], index) => <a key={id} href={home ? `#${id}` : `/#${id}`} onClick={event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                menuDestination.current = home ? id : `/#${id}`;
                setMenuOpen(false);
              }}><span className="menu-number">{String(index + 1).padStart(2, "0")}</span>{label}</a>)}
              <a href="/jogo" aria-current={home ? undefined : "page"} onClick={event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                menuDestination.current = "/jogo";
                setMenuOpen(false);
              }}>
                <span className="menu-number">09</span>Ir ao jogo
              </a>
            </nav>
            <div className="menu-theme"><span>Tema escuro</span><CinematicThemeSwitcher motionEnabled={motionEnabled} /></div>
            <a className="menu-phone" href="tel:+551433721836"><Phone size={17} aria-hidden="true" />{lar.fixedPhone}</a>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  </header>;
}
