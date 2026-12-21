import { useState } from "react";
import { usePageTitle } from "../services/usePageTitle";
import { isWork, useCatalog, useText, type Entry } from "../studio/data";
import { optimizeImage } from "../services/cloudinary";

export default function Products() {
  const t = useText();
  usePageTitle(t("Loja", "Shop"));
  const [kind, set] = useState("");
  const { entries, error, reload } = useCatalog();
  const groups: Record<string, string> = {
    "": t("Todos", "All"),
    preset: "Presets",
    lut: "LUTs",
    plugin: "Plugins",
    course: t("Cursos", "Courses"),
  };
  const cdn = "https://res.cloudinary.com/dvqbwddan/image/upload/";
  const goods: Entry[] = [
    ...entries.filter((p) => !isWork(p.kind)),
    {
      id: -1,
      kind: "preset",
      title: t("Pack de Edição", "Editing pack"),
      description: t(
        "Presets, LUTs e templates para acelerar a edição.",
        "Presets, LUTs and templates to speed up your edit.",
      ),
      cover: optimizeImage(
        cdn + "v1770753125/Sowe-Site/Capa-do-Pack-de-editing_u3a4ht.jpg",
        900,
      ),
      url: "https://evertonwience.gumroad.com/l/mgqmy",
    },
    {
      id: -2,
      kind: "course",
      title: "CS Economy",
      description: t(
        "Curso em português sobre o mercado de skins de CS2.",
        "Portuguese course on the CS2 skin market.",
      ),
      cover: optimizeImage(
        cdn + "v1770788616/Sowe-Site/Capa-CS-ECONOMY_vtypfr.jpg",
        900,
      ),
      url: "https://go.hotmart.com/G104389853D",
    },
    {
      id: -3,
      kind: "course",
      title: "Criptomoedas do Zero",
      description: t(
        "Segurança, carteiras, trading e uso real. Curso em português.",
        "Wallets, security and trading. Taught in Portuguese.",
      ),
      cover: optimizeImage(
        cdn + "v1769550317/Sowe-Site/CAPA-DO-CURSO_ezbomx.jpg",
        900,
      ),
      url: "https://go.hotmart.com/W104080017A?dp=1",
    },
  ];
  const filtered = goods.filter(
    (g) => !kind || g.kind === kind || (kind === "lut" && g.id === -1),
  );
  return (
    <div className="bounds section">
      <div className="title">
        <div className="eyebrow">Sowe Store</div>
        <h1>{t("Ferramentas de edição", "Editing tools")}</h1>
        <p>
          {t(
            "Escolha seu produto aqui. Confira a compatibilidade, o preço e a licença na página de compra do Gumroad ou da Hotmart.",
            "Choose your product here. Check compatibility, pricing and licensing on Gumroad or Hotmart before you buy.",
          )}
        </p>
      </div>
      <div className="tabs space">
        {Object.entries(groups).map(([k, name]) => (
          <button
            key={k}
            aria-pressed={k === kind}
            className={k === kind ? "on" : ""}
            onClick={() => set(k)}
          >
            {name}
          </button>
        ))}
      </div>
      {error && (
        <button className="adminNote" onClick={reload}>
          {t("Catálogo parcial. Tentar novamente", "Partial catalog. Retry")}
        </button>
      )}
      <div className="cards">
        {filtered.map((g) => {
          const store = new URL(g.url).hostname.endsWith("gumroad.com")
            ? "Gumroad"
            : "Hotmart";
          return (
            <article className="stack product" key={g.id}>
              <a
                className="art photo"
                href={g.url}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  loading="lazy"
                  src={g.cover}
                  alt={g.title}
                  referrerPolicy="no-referrer"
                />
                <span className="badge">
                  {g.id === -1 ? "Presets + LUTs" : groups[g.kind]}
                </span>
              </a>
              <h3>{g.title}</h3>
              <p>{g.description}</p>
              <a
                href={g.url}
                className="btn primary"
                target="_blank"
                rel="noreferrer"
              >
                {t("Comprar no", "Buy on")} {store} ↗
              </a>
            </article>
          );
        })}
        {!filtered.length && (
          <div className="panel stack">
            <h3>{groups[kind]}</h3>
            <p>{t("Em breve", "Coming soon")}</p>
          </div>
        )}
      </div>
      {(!kind || kind === "course") && (
        <p className="note">
          {t(
            "Conteúdo educacional. Ganhos em trading e skins envolvem risco, sem garantia de resultado.",
            "Educational content. Trading and skins carry risk. Results are not guaranteed.",
          )}
        </p>
      )}
      {!kind && (
        <div className="band mt">
          <h3>
            {t(
              "Modelos 3D, assets e Edição de Alto Valor",
              "3D models, assets and Edição de Alto Valor",
            )}
          </h3>
          <span className="badge">{t("Em breve", "Coming soon")}</span>
        </div>
      )}
    </div>
  );
}
