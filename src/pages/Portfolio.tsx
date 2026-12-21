import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { usePageTitle } from "../services/usePageTitle";
import { useCatalog, useText, type Work } from "../studio/data";

function WorkDialog({ work, close }: { work: Work; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = useText();
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="project-title" onClose={close}>
      <div className="dialogIn">
        <div className="row">
          <h2 id="project-title">{work.title}</h2>
          <button
            aria-label={t("Fechar", "Close")}
            className="x"
            onClick={close}
          >
            ×
          </button>
        </div>
        {work.youtubeId ? (
          <iframe
            className="wide"
            style={{ aspectRatio: "16/9", border: 0 }}
            src={"https://www.youtube-nocookie.com/embed/" + work.youtubeId}
            title={work.title}
            allowFullScreen
          />
        ) : (
          <img className="wide" src={work.cover} alt="" />
        )}
        <p>{work.description}</p>
        <div className="flex">
          <a className="btn" href={work.url} rel="noreferrer" target="_blank">
            {t("Ver projeto", "View work")} ↗
          </a>
          <Link className="btn primary" to="/agendar">
            {t("Agendar conversa", "Book a call")}
          </Link>
        </div>
      </div>
    </dialog>
  );
}
export function WorkGrid({ works }: { works: Work[] }) {
  const [selected, select] = useState<Work>();
  const t = useText();
  return (
    <>
      <div className="cards">
        {works.map((p) => (
          <button className="project" key={p.key} onClick={() => select(p)}>
            <span className="art photo">
              <img
                loading="lazy"
                src={p.cover}
                alt=""
                referrerPolicy="no-referrer"
              />
              <span className="badge">
                {p.kind === "site"
                  ? "Web"
                  : p.kind === "imovel"
                    ? t("Imóveis", "Real estate")
                    : t("Vídeo e VFX", "Video & VFX")}
              </span>
            </span>
            <h3>{p.title} ↗</h3>
          </button>
        ))}
      </div>
      {selected && (
        <WorkDialog work={selected} close={() => select(undefined)} />
      )}
    </>
  );
}
export default function Portfolio() {
  const t = useText();
  usePageTitle(t("Portfólio", "Work"));
  const { works, error, data, reload } = useCatalog();
  const [params] = useSearchParams();
  const options = [
    ["", t("Todos", "All")],
    ["video", t("Vídeos e VFX", "Video & VFX")],
    ["imovel", t("Imóveis", "Real estate")],
    ["site", "Websites"],
  ];
  const kind = options.find(([k]) => k === params.get("tipo"))?.[0] ?? "";
  const shown = works.filter((p) => !kind || kind === p.kind);
  return (
    <div className="bounds section">
      <div className="title">
        <div className="eyebrow">Sowe Studio</div>
        <h1>{t("Portfólio", "Selected work")}</h1>
        <p>
          {t(
            "Explore os projetos por tipo. Abra cada trabalho para ver o vídeo ou visitar o site.",
            "Filter by type, then open a project to watch the video or visit the site.",
          )}
        </p>
      </div>
      <div className="tabs space">
        {options.map(([k, name]) => (
          <Link
            key={k}
            to={k ? "?tipo=" + k : "/portfolio"}
            className={kind === k ? "on" : ""}
            aria-current={kind === k ? "page" : undefined}
          >
            {name}
          </Link>
        ))}
      </div>
      {error && (
        <button className="adminNote" onClick={reload}>
          {t(
            "Catálogo parcial. Tentar novamente",
            "Some work is unavailable. Retry",
          )}
        </button>
      )}
      <WorkGrid works={shown} />
      {!shown.length && data && (
        <div className="panel stack">
          <h3>{t("Quer ver uma amostra?", "Looking for a sample?")}</h3>
          <p>
            {t(
              "Ainda não há um projeto público nesta categoria. Conte o que deseja produzir.",
              "There are no public projects in this category yet. Tell me what you’re working on.",
            )}
          </p>
          <Link className="btn primary" to="/agendar">
            {t("Pedir uma amostra", "Request a sample")}
          </Link>
        </div>
      )}
      <div className="band mt">
        <h3>{t("Tem um projeto em mente?", "Have a project in mind?")}</h3>
        <Link className="btn" to="/agendar">
          {t("Agendar conversa", "Book a call")} ↗
        </Link>
      </div>
    </div>
  );
}
