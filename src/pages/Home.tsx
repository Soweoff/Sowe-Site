import { Link } from "react-router-dom";
import { useCatalog, useText } from "../studio/data";
import { WorkGrid } from "./Portfolio";
import { usePageTitle } from "../services/usePageTitle";

export default function Home() {
  const t = useText();
  usePageTitle(
    t(
      "Everton Souza Wience · Edição e VFX",
      "Everton Souza Wience · Video editing & VFX",
    ),
  );
  const { highlights } = useCatalog();
  return (
    <>
      <div className="hero">
        <div className="bounds">
          <div className="eyebrow">Everton Souza Wience</div>
          <h1>
            {t("Editor de vídeo.", "Video editor.")}
            <br />
            <em>{t("Artista VFX.", "VFX artist.")}</em>
          </h1>
          <p>
            {t(
              "Crio vídeos, efeitos em 3D e sites para marcas e criadores. Aqui você encontra meus trabalhos, canais e ferramentas de edição.",
              "I create films, 3D effects and websites for brands and creators. Explore my work, channels and editing tools.",
            )}
          </p>
          <div className="flex">
            <Link className="btn primary" to="/portfolio">
              {t("Ver portfólio", "View work")} ↗
            </Link>
            <Link className="btn" to="/agendar">
              {t("Agendar conversa", "Book a call")}
            </Link>
          </div>
        </div>
      </div>
      <section className="bounds section">
        <div className="row wrap">
          <h2>{t("Projetos em destaque", "Selected work")}</h2>
          <Link to="/portfolio" className="tool gold">
            {t("Ver todos", "See all work")} ↗
          </Link>
        </div>
        <WorkGrid works={highlights} />
      </section>
      <section className="bounds section">
        <div className="cols">
          <div className="stack">
            <div className="eyebrow">Sowe Studio</div>
            <h2>{t("Por trás do estúdio", "Behind the studio")}</h2>
            <p>
              {t(
                "Sou o Everton. Comecei fazendo vídeos para os meus canais. Hoje também edito para clientes, desenvolvo sites e crio as ferramentas que quero usar no meu dia a dia.",
                "I’m Everton. I started with my own YouTube channels. Now I also edit for clients, build websites and make tools for my daily workflow.",
              )}
            </p>
            <Link className="btn" to="/sobre">
              {t("Minha história", "My story")}
            </Link>
          </div>
          <div>
            {[
              ["/edition", t("Trabalhe comigo", "Work with me")],
              [
                "/youtube",
                t("Canais e parceiros de CS2", "Channels and CS2 partners"),
              ],
              [
                "/products",
                t("Presets, LUTs e plugins", "Presets, LUTs and plugins"),
              ],
            ].map(([path, title]) => (
              <Link key={path} to={path} className="band">
                <h3>{title}</h3>↗
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
