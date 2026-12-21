import { useState } from "react";
import { Link } from "react-router-dom";
import { rrulestr } from "rrule";
import { api } from "../services/api";
import {
  useData,
  useAction,
  useCatalog,
  fields,
  br,
  kinds,
  today,
  type Account,
} from "./data";
import type { Job } from "./Projects";
import type { CalendarEvent } from "../services/useZohoCalendar";

function occurrences(rows: CalendarEvent[], from: string, to: string) {
  return rows
    .flatMap((e) => {
      if (!e.start) return [];
      if (e.rrule) {
        try {
          const dates = rrulestr(e.rrule).between(
            new Date(from + "T00:00Z"),
            new Date(to + "T23:59Z"),
            true,
          );
          return dates.map((d) => ({
            ...e,
            start: d.toISOString().slice(0, 16),
          }));
        } catch {
          return [];
        }
      }
      return e.start.slice(0, 10) <= to &&
        (e.start.slice(0, 10) >= from || (e.end ?? "") > from + "T00:00:00")
        ? [e]
        : [];
    })
    .sort((a, b) => a.start.localeCompare(b.start));
}
function Upcoming() {
  const day = today();
  const offset = (n: number) =>
    today(new Date(Date.parse(day + "T12:00:00Z") + n * 86400000));
  const to = offset(6);
  const range = "&from=" + day + "&to=" + offset(7);
  const personal = useData<CalendarEvent[]>(
    "/zoho/events?calendar=personal" + range,
  );
  const tnk = useData<CalendarEvent[]>(
    "/zoho/events?calendar=tnk_store" + range,
  );
  const agenda = occurrences(
    [...(personal.data ?? []), ...(tnk.data ?? [])],
    day,
    to,
  );
  return (
    <section className="panel stack">
      <h2>Agenda dos próximos 7 dias</h2>
      <div className="flex">
        <small>Horário de Brasília</small>
        <button
          className="tool gold"
          onClick={() => {
            personal.reload();
            tnk.reload();
          }}
        >
          Atualizar ↻
        </button>
      </div>
      {personal.error && <p role="alert">Sowe Studio · {personal.error}</p>}
      {tnk.error && <p role="alert">TNK · {tnk.error}</p>}
      {((!personal.data && !personal.error) || (!tnk.data && !tnk.error)) && (
        <p>Carregando agenda…</p>
      )}
      {agenda.slice(0, 10).map((e) => (
        <Link to="/admin" className="band" key={e.calendar + e.id + e.start}>
          <div>
            <b>{e.title}</b>
            <small>
              {e.calendar === "personal" ? "Sowe Studio" : "TNK Store"} ·{" "}
              {br(e.start)}
            </small>
          </div>
          <span className="badge gold">
            {e.start.slice(11, 16) || "Dia todo"}
          </span>
        </Link>
      ))}
      {!agenda.length && personal.data && tnk.data && (
        <p>Sem compromissos neste período.</p>
      )}
      <Link to="/admin" className="tool gold">
        Calendário completo →
      </Link>
    </section>
  );
}

export function RequestSchedule() {
  const [open, toggle] = useState(false);
  return (
    <div className="studio">
      <div className="main">
        <div className="schedule stack">
          <button
            className="btn slim outline"
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            {open
              ? "Ocultar compromissos"
              : "Conferir agenda dos próximos 7 dias"}
          </button>
          {open && <Upcoming />}
        </div>
      </div>
    </div>
  );
}
export function Today() {
  const day = today();
  const tasks = useData<{
    stats: { completedToday: number; pending: number; level: number };
    tasks: { id: number; title: string; xp: number }[];
  }>("/tasks");
  const requests = useData<{ id: string; name: string; start: string }[]>(
    "/booking/admin/pending",
  );
  const jobs = useData<Job[]>("/studio/projects");
  const active = jobs.data
    ?.filter((j) => j.status !== "DELIVERED")
    .sort((a, b) => a.due.localeCompare(b.due));
  const panels = [tasks, requests, jobs];
  return (
    <>
      <div className="row wrap">
        <div>
          <h1>Meu dia</h1>
          <p>{br(day)} · Horário de Brasília</p>
        </div>
        <Link className="btn primary slim" to="/admin">
          Abrir calendário ↗
        </Link>
      </div>
      <div className="stack">
        {panels.map(
          (p, i) =>
            p.error && (
              <button className="adminNote" key={i} onClick={p.reload}>
                {["Missões", "Pedidos", "Projetos"][i]} · {p.error} ↻
              </button>
            ),
        )}
        <div className="stats">
          {[
            [
              "Missões concluídas hoje",
              tasks.data?.stats.completedToday,
              "/admin/tarefas",
            ],
            ["Pedidos pendentes", requests.data?.length, "/admin/agendamentos"],
            ["Projetos ativos", active?.length, "/admin/projetos"],
          ].map(([label, n, path]) => (
            <Link className="panel" key={path} to={String(path)}>
              <small>{label} ↗</small>
              <b className="value">{n ?? "—"}</b>
            </Link>
          ))}
        </div>
        <div className="cols">
          <div className="stack">
            <Upcoming />
            <section className="panel stack">
              <h2>Agenda e pedidos</h2>
              {requests.data?.slice(0, 5).map((r) => (
                <div className="band" key={r.id}>
                  <b>{r.name}</b>
                  <small>
                    {br(r.start)} · {r.start.slice(11, 16)}
                  </small>
                </div>
              ))}
              {requests.data?.length === 0 && <p>Nenhum pedido pendente.</p>}
              <Link to="/admin/agendamentos" className="tool gold">
                Gerenciar pedidos →
              </Link>
            </section>
          </div>
          <div className="stack">
            <section className="panel stack">
              <h2>Missões em aberto</h2>
              {tasks.data?.tasks.slice(0, 5).map((q) => (
                <div className="band" key={q.id}>
                  <b>{q.title}</b>
                  <span className="badge">{q.xp} XP</span>
                </div>
              ))}
              {tasks.data?.tasks.length === 0 && (
                <p>Nenhuma missão pendente.</p>
              )}
              <Link to="/admin/tarefas" className="tool gold">
                Missões e relatórios →
              </Link>
            </section>
            <section className="panel stack">
              <h2>Próximas entregas</h2>
              {active?.slice(0, 5).map((j) => (
                <div className="band" key={j.id}>
                  <div>
                    <b>{j.title}</b>
                    <small>
                      {j.client?.name} ·{" "}
                      {j.status === "CHANGES"
                        ? "Revisar ajustes"
                        : j.status === "APPROVED"
                          ? "Aprovado"
                          : "Em revisão"}
                    </small>
                  </div>
                  <span className={j.due < day ? "danger" : ""}>
                    {br(j.due)}
                  </span>
                </div>
              ))}
              {!active?.length && jobs.data && <p>Sem entregas em aberto.</p>}
              <Link to="/admin/projetos" className="tool gold">
                Gerenciar projetos →
              </Link>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

const scopes = [
  ["planner", "Calendário TNK · somente leitura"],
  ["requests", "Pedidos · consultar contatos, aprovar e recusar"],
  ["projects", "Clientes e projetos · contas, prévias e entregas"],
  ["sales", "Vendas · contas, relatórios, lançamentos e exclusões"],
  ["catalog", "Portfólio e loja · publicar e remover itens"],
  ["metrics", "Métricas privadas do YouTube"],
];
export function Permissions() {
  const { data, error, reload } = useData<Account[]>("/studio/permissions");
  const { run, busy, notice } = useAction(reload);
  const [id, select] = useState("");
  const user = data?.find((a) => String(a.id) === id);
  const granted = user?.studioGrant?.scopes ?? [];
  return (
    <div className="stack narrow">
      <h1>Permissões</h1>
      <p>
        Por padrão, cada cliente acessa apenas os próprios dados. Autorize
        módulos da equipe por conta. A agenda pessoal, as missões, as metas e
        esta tela continuam restritas à administração.
      </p>
      {error && <button onClick={reload}>{error} ↻</button>}
      <label>
        Conta
        <select value={id} onChange={(e) => select(e.target.value)}>
          <option value="">Selecione uma pessoa</option>
          {data?.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} · {a.email} ({a.studioGrant?.scopes.length ?? 0})
            </option>
          ))}
        </select>
      </label>
      {user && (
        <form
          key={id + ":" + granted.join()}
          className="panel stack tasks"
          onSubmit={(e) => {
            e.preventDefault();
            const allow = new FormData(e.currentTarget).getAll("scope");
            if (
              confirm(
                "Salvar o acesso de " +
                  user.email +
                  " a " +
                  allow.length +
                  " módulo(s)?",
              )
            )
              void run(
                () => api.put("/studio/permissions/" + id, { scopes: allow }),
                "Acessos atualizados para " + user.email + ".",
              );
          }}
        >
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          {scopes.map(([key, label]) => (
            <label key={key}>
              <input
                type="checkbox"
                name="scope"
                defaultChecked={granted.includes(key)}
                value={key}
              />
              <span>{label}</span>
            </label>
          ))}
          <small>
            As permissões valem para todos os registros de cada módulo.
            Desmarque todas e salve para revogar o acesso da equipe.
          </small>
          <button className="btn primary" disabled={busy}>
            Salvar permissões
          </button>
        </form>
      )}
      {notice && <p role="status">{notice}</p>}
    </div>
  );
}

export function Catalog() {
  const { works, highlights, entries, error, reload, data } = useCatalog();
  const { run, busy, notice } = useAction(reload);
  return (
    <div className="stack">
      <h1>Portfólio e loja</h1>
      <p>
        Escolha até três trabalhos para a página inicial. Publique somente
        materiais com autorização.
      </p>
      {error && (
        <button className="adminNote" onClick={reload}>
          {error} ↻
        </button>
      )}
      {notice && (
        <p role="status" className="adminNote">
          {notice}
        </p>
      )}
      {data && (
        <div className="cols">
          <form
            key={highlights.map((p) => p.key).join()}
            className="panel stack tasks"
            onSubmit={(e) => {
              e.preventDefault();
              const featured = new FormData(e.currentTarget).getAll("key");
              if (featured.length > 3) {
                alert("Escolha até três projetos.");
                return;
              }
              void run(
                () => api.put("/studio/featured", { featured }),
                "Destaques salvos.",
              );
            }}
          >
            <h2>Projetos em destaque</h2>
            {works.map((p) => (
              <label key={p.key}>
                <input
                  type="checkbox"
                  name="key"
                  value={p.key}
                  defaultChecked={highlights.some((h) => h.key === p.key)}
                />
                <span>{p.title}</span>
              </label>
            ))}
            <small>Sem seleção, são exibidos os destaques padrão.</small>
            <button className="btn" disabled={busy}>
              Salvar destaques
            </button>
          </form>
          <form
            className="panel stack"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const body = fields(form);
              if (confirm("Publicar " + body.title + " no site?"))
                void run(async () => {
                  await api.post("/studio/catalog", body);
                  form.reset();
                }, "Item publicado.");
            }}
          >
            <h2>Publicar item</h2>
            <label>
              Categoria
              <select name="kind">
                {Object.entries(kinds).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Título
              <input name="title" maxLength={105} required />
            </label>
            <label>
              Descrição
              <textarea name="description" maxLength={1200} required />
            </label>
            <label>
              Imagem de capa pública
              <input
                name="cover"
                type="url"
                pattern="https://.+"
                maxLength={2048}
                placeholder="https://"
                required
              />
            </label>
            <label>
              Link público do projeto ou produto
              <input
                name="url"
                type="url"
                pattern="https://.+"
                maxLength={2048}
                placeholder="https://"
                required
              />
            </label>
            <small>
              Produtos digitais aceitam links do Gumroad e da Hotmart. Não use o
              link do arquivo pago.
            </small>
            <button disabled={busy} className="btn primary">
              Publicar no site
            </button>
          </form>
        </div>
      )}
      <div className="panel stack">
        <h2>Itens adicionados no painel</h2>
        {entries.map((e) => (
          <div className="band" key={e.id}>
            <a href={e.url} target="_blank" rel="noreferrer">
              {e.title} ↗<small>{kinds[e.kind]}</small>
            </a>
            <button
              className="danger"
              disabled={busy}
              onClick={() => {
                if (confirm("Retirar " + e.title + " do site?"))
                  void run(
                    () => api.delete("/studio/catalog/" + e.id),
                    "Item retirado.",
                  );
              }}
            >
              Remover
            </button>
          </div>
        ))}
        {!entries.length && (
          <p>
            Os projetos e produtos originais continuam no site. Novos itens
            aparecem aqui.
          </p>
        )}
      </div>
    </div>
  );
}
