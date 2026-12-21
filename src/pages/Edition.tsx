import { Link } from "react-router-dom";
import { useText } from "../studio/data";
import { usePageTitle } from "../services/usePageTitle";
export default function Edition() {
  const t = useText();
  usePageTitle(t("Serviços", "Services"));
  const services = [
    [
      "b",
      t("Edição imobiliária", "Real estate editing"),
      t(
        "Você envia o tour e as imagens de drone. Eu cuido da montagem, da cor e do som. Posso entregar o filme principal e cortes verticais com a sua marca.",
        "Send your walkthrough and drone footage. I handle the edit, color and sound, then deliver a listing film and vertical cuts under your brand.",
      ),
      "imovel",
    ],
    [
      "a",
      t("Anúncios e marketing", "Ads & marketing"),
      t(
        "Planejo o roteiro e edito anúncios com diferentes aberturas para testar. Podemos incluir gestão de campanhas e relatórios. A verba de mídia é definida à parte.",
        "I script and edit ads with alternate hooks for testing. Campaign management and reporting are available. Media spend is separate.",
      ),
      "video",
    ],
    [
      "c",
      t("Edição, VFX e 3D", "Editing, VFX & 3D"),
      t(
        "Da montagem de um vídeo de YouTube à composição de uma cena com efeitos, trabalho o ritmo e o acabamento a partir do seu material.",
        "From YouTube videos to compositing, I work with your footage to shape the pacing and finish.",
      ),
      "video",
    ],
    [
      "f",
      t("Desenvolvimento web", "Web development"),
      t(
        "Crio portfólios e páginas de campanha, do desenho das telas à implementação. Definimos as páginas e integrações na primeira conversa.",
        "I design and build portfolios and campaign pages. We’ll map out the pages and integrations during our first call.",
      ),
      "site",
    ],
  ];
  return (
    <div className="bounds section">
      <div className="title">
        <div className="eyebrow">{t("Trabalhe comigo", "Work with me")}</div>
        <h1>{t("Como posso ajudar?", "How can I help?")}</h1>
        <p>
          {t(
            "Conte o que você precisa entregar. Antes de começar, combinamos formatos, prazo, orçamento e rodadas de ajustes.",
            "Tell me about your project. We’ll agree on formats, timeline, budget and revisions before the first cut.",
          )}
        </p>
      </div>
      <div className="mt">
        {services.map(([art, title, copy, kind]) => (
          <section className="service" key={title}>
            <div className={"art " + art} aria-hidden="true" />
            <div className="stack">
              <h2>{title}</h2>
              <p>{copy}</p>
              <div className="flex">
                <Link
                  className="btn primary"
                  to={"/agendar?assunto=" + encodeURIComponent(title)}
                >
                  {t("Conversar sobre o projeto", "Discuss a project")}
                </Link>
                <Link className="tool gold" to={"/portfolio?tipo=" + kind}>
                  {t("Ver portfólio", "View work")} ↗
                </Link>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function About() {
  const t = useText();
  usePageTitle(t("Sobre mim", "About me"));
  return (
    <div className="bounds section">
      <div className="title">
        <div className="eyebrow">Everton Souza Wience</div>
        <h1>{t("Eu sou o Everton.", "I’m Everton.")}</h1>
        <p>
          {t(
            "A Sowe Studio é onde reúno minha vida como editor, artista de efeitos visuais, criador de conteúdo e desenvolvedor.",
            "Sowe Studio is my home as a video editor, VFX artist, content creator and developer.",
          )}
        </p>
      </div>
      <div className="service mt">
        <div className="art f" />
        <div className="stack">
          <h2>{t("Do YouTube ao estúdio", "From YouTube to the studio")}</h2>
          <p>
            {t(
              "Comecei editando para os meus próprios canais. Testar o que prende a atenção de quem assiste virou parte do meu trabalho com campanhas, imóveis e vídeos para marcas.",
              "Editing for my own channels taught me to test what keeps viewers watching. I bring that experience to campaigns, real estate and brand videos.",
            )}
          </p>
          <p>
            {t(
              "Trabalho a partir do Brasil e posso receber arquivos de qualquer lugar. Também desenvolvo sites e ferramentas que uso na minha rotina.",
              "I work remotely from Brazil with footage from around the world. I also build websites and tools for my daily workflow.",
            )}
          </p>
          <div className="flex">
            <Link className="btn" to="/youtube">
              {t("Meus canais", "My channels")}
            </Link>
            <Link className="btn primary" to="/agendar">
              {t("Agendar conversa", "Book a call")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
