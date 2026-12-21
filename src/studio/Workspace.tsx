import { useEffect, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Logo } from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import { usePageTitle } from "../services/usePageTitle";
import Dashboard from "../pages/Dashboard";
import UserDashboard from "../pages/UserDashboard";
import Metrics from "../pages/Metrics";
import Tasks from "../pages/Tasks";
import Goal from "../pages/Goal";
import Bookings from "../pages/Bookings";
import { useData, useText, type Account } from "./data";
import { Client, Projects } from "./Projects";
import { Today, Permissions, Catalog, RequestSchedule } from "./Admin";
import Sales from "./Sales";
import Icon from "./Icon";

type Tab = [string, string, string, ReactNode, string?, boolean?];
export default function Workspace({ toggle }: { toggle: () => void }) {
  const { logout, role } = useAuth();
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, "");
  const navigate = useNavigate();
  const t = useText();
  const { data: me, error, reload } = useData<Account>("/studio/me");
  const owner = role === "ADMIN";
  const grants = me?.studioGrant?.scopes ?? [];
  const personal: Tab[] = [
    [
      "/dashboard",
      t("Visão geral", "Overview"),
      "grid",
      <Client name={me?.name} />,
    ],
    [
      "/dashboard/projetos",
      t("Meus projetos", "My projects"),
      "case",
      <Client page="projects" />,
    ],
    [
      "/dashboard/agenda",
      t("Reuniões", "Meetings"),
      "cal",
      <Client page="agenda" />,
    ],
    [
      "/dashboard/compras",
      t("Minhas compras", "Purchases"),
      "bag",
      <Client page="orders" />,
    ],
  ];
  const admin: Tab[] = [
    ["/admin", "Calendário", "cal", <Dashboard />, "owner", true],
    ["/admin/dia", "Meu dia", "grid", <Today />, "owner"],
    ["/admin/tarefas", "Missões", "task", <Tasks />, "owner", true],
    ["/admin/meta", "Metas", "goal", <Goal />, "owner", true],
    [
      "/admin/agendamentos",
      "Agenda e pedidos",
      "doc",
      <>
        {owner && <RequestSchedule />}
        <Bookings />
      </>,
      "requests",
      true,
    ],
    [
      "/admin/projetos",
      "Clientes e projetos",
      "case",
      <Projects />,
      "projects",
    ],
    ["/admin/vendas", "Vendas", "chart", <Sales />, "sales"],
    [
      "/admin/metrics",
      "Métricas YouTube",
      "video",
      <Metrics />,
      "metrics",
      true,
    ],
    ["/admin/portfolio", "Portfólio e loja", "layers", <Catalog />, "catalog"],
    ["/admin/permissoes", "Permissões", "lock", <Permissions />, "owner"],
    [
      "/dashboard/planejamento",
      "Agenda TNK",
      "cal",
      <UserDashboard />,
      "planner",
      true,
    ],
  ];
  const allowed = owner
    ? admin.filter((a) => a[4] !== "planner")
    : [...personal, ...admin.filter((a) => grants.includes(a[4] ?? ""))];
  const current = allowed.find((a) => a[0] === path);
  usePageTitle(current?.[1] ?? "Sowe Studio");
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [path]);
  if (!current) {
    if (!owner && !me)
      return (
        <div className="studio">
          <div className="bounds section">
            {error ? (
              <button onClick={reload}>{error} ↻</button>
            ) : (
              "Carregando…"
            )}
          </div>
        </div>
      );
    return <Navigate to={owner ? "/admin" : "/dashboard"} replace />;
  }
  const [, , , page, , legacy] = current;
  return (
    <div className="studio-workspace">
      <div className="studio side-bg">
        <aside className="side">
          <Logo />
          <small>
            {owner ? "Administração" : t("Área do cliente", "Client portal")}
          </small>
          <div className="rail" role="navigation" aria-label="Painel">
            {allowed.map(([to, title, icon], i) => (
              <div key={to}>
                {!owner && i === personal.length && <small>Equipe</small>}
                <Link
                  className={to === path ? "on" : ""}
                  aria-current={to === path ? "page" : undefined}
                  to={to}
                >
                  <Icon name={icon} />
                  {title}
                </Link>
              </div>
            ))}
          </div>
          <select
            aria-label="Navegação"
            className="mobileNav"
            value={path}
            onChange={(e) => navigate(e.target.value)}
          >
            {allowed.map(([to, title]) => (
              <option key={to} value={to}>
                {title}
              </option>
            ))}
          </select>
        </aside>
      </div>
      <div className="portal-body">
        <div className="studio">
          <div className="bar row wrap">
            <Link className="tool" to="/">
              ← {t("Ver site", "View site")}
            </Link>
            <div className="flex">
              <Link className="tool gold" to="/products">
                <Icon name="bag" />
                {t("Abrir loja", "Open shop")}
              </Link>
              {!owner && <button onClick={toggle}>{t("EN", "PT")}</button>}
              <span className="avatar" title={me?.name}>
                {me?.name.slice(0, 2).toUpperCase() ?? "S"}
              </span>
              <button
                className="tool"
                onClick={() => {
                  logout();
                  navigate("/", { replace: true });
                }}
              >
                {t("Sair", "Log out")}
              </button>
            </div>
          </div>
          {error && (
            <button className="adminNote" onClick={reload}>
              {error} ↻
            </button>
          )}
        </div>
        {legacy ? (
          <main className="container legacy" key={path}>
            {page}
          </main>
        ) : (
          <main className="studio" key={path}>
            <div className="main">
              <div className="inner break">{page}</div>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
