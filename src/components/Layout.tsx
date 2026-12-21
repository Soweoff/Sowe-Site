import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { BRAND } from "../data/brand";
import { useText } from "../studio/data";

export function Logo() {
  return (
    <Link className="identity" to="/">
      <span className="sign" aria-hidden>
        S
      </span>
      Sowe Studio
    </Link>
  );
}
export default function Layout({ toggle }: { toggle: () => void }) {
  const { token, role } = useAuth();
  const [open, set] = useState(false);
  const { pathname, hash } = useLocation();
  const t = useText();
  const account = token
    ? role === "ADMIN"
      ? "/admin"
      : "/dashboard"
    : "/login";
  const label = token ? t("Painel", "Account") : t("Entrar", "Log in");
  const modern = [
    "/",
    "/portfolio",
    "/edition",
    "/sobre",
    "/products",
  ].includes(pathname);
  useEffect(() => {
    if (hash === "#cs2") document.getElementById("cs2")?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return (
    <div className="layout-wrapper">
      <div className="studio">
        <div
          className="mast"
          role="banner"
          onKeyDown={(e) => {
            if (e.key === "Escape") set(false);
          }}
        >
          <div
            className="row bounds"
            onClick={(e) => {
              if ((e.target as Element).closest("a")) set(false);
            }}
          >
            <Logo />
            <div
              role="navigation"
              aria-label="Sowe Studio"
              className={"links" + (open ? " open" : "")}
              id="pages"
              onClick={() => set(false)}
            >
              {[
                ["/portfolio", t("Portfólio", "Work")],
                ["/edition", t("Serviços", "Services")],
                ["/youtube", t("Canais", "Channels")],
                ["/products", t("Loja", "Shop")],
                ["/sobre", t("Sobre mim", "About")],
              ].map(([to, name]) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => (isActive ? "on" : "")}
                >
                  {name}
                </NavLink>
              ))}
              <Link className="mobileOnly" to="/agendar">
                {t("Agendar conversa", "Book a call")}
              </Link>
            </div>
            <div className="flex actions">
              <button
                type="button"
                className="tool gold"
                aria-label={t("Switch to English", "Mudar para português")}
                onClick={toggle}
              >
                {t("EN", "PT")}
              </button>
              <Link className="tool" to={account} onClick={() => set(false)}>
                {label}
              </Link>
              <Link className="btn primary" to="/agendar">
                {t("Agendar", "Book a call")} ↗
              </Link>
              <button
                className="burger"
                aria-expanded={open}
                aria-controls="pages"
                aria-label="Menu"
                onClick={() => set(!open)}
              >
                {open ? "×" : "☰"}
              </button>
            </div>
          </div>
        </div>
      </div>
      {modern ? (
        <main className="studio">
          <Outlet />
        </main>
      ) : (
        <div className="container">
          <main>
            <Outlet />
          </main>
        </div>
      )}
      <div className="studio">
        <div role="contentinfo" className="bottom">
          <div className="bounds row wrap foot">
            <Logo />
            <div className="flex">
              <Link to="/portfolio?tipo=site">Websites</Link>
              <Link to="/youtube">YouTube</Link>
              <Link to="/youtube#cs2">CS2</Link>
              <a href="https://www.instagram.com/sowevfx">Instagram</a>
              <a href={BRAND.whatsapp}>WhatsApp</a>
              <Link to="/privacidade">{t("Privacidade", "Privacy")}</Link>
            </div>
            <small>
              © {new Date().getFullYear()} Sowe Studio · CNPJ 62.808.317/0001-06
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}
