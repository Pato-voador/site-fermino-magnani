import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import GameEmbed from "@/components/GameEmbed";
import "./jogo.css";

export const metadata: Metadata = {
  title: "Hora do Lanche! | Lar da Criança Fermino Magnani",
  description: "Prepare refeições e cuide da fila em Hora do Lanche!, o jogo do Lar da Criança Fermino Magnani.",
};

export default function GamePage() {
  return <>
    <a className="skip-link" href="#conteudo">Pular para o jogo</a>
    <SiteHeader />
    <main id="conteudo" className="game-page wrap" tabIndex={-1}>
      <div className="game-page-intro">
        <div>
          <h1>Vamos preparar o lanche?</h1>
          <p>Prepare refeições e cuide da fila em Hora do Lanche!</p>
        </div>
      </div>
      <GameEmbed />
    </main>
  </>;
}
