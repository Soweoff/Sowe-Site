import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import {
  type Account,
  useText,
  fields,
  useAction,
  useData,
  money,
  clock,
  br,
} from "./data";

export type Job = {
  id: number;
  title: string;
  brief: string;
  client?: Account;
  preview: string;
  delivery?: string;
  version: number;
  status: string;
  due: string;
  feedback: { id: number; version: number; message: string; second: number }[];
};
type ClientData = {
  projects: Job[];
  meetings: { id: number; subject: string; start: string; status: string }[];
  orders: {
    id: number;
    label: string;
    currency: string;
    amount: number;
    soldAt: string;
  }[];
};

function Review({
  job,
  reload,
  admin = false,
}: {
  job: Job;
  reload: () => void;
  admin?: boolean;
}) {
  const translate = useText();
  const t = admin ? (pt: string) => pt : translate;
  const { run, notice, busy } = useAction(reload);
  const status: Record<string, string> = {
    REVIEW: t("Em revisão", "In review"),
    CHANGES: t("Ajustes solicitados", "Changes requested"),
    APPROVED: t("Aprovado", "Approved"),
    DELIVERED: t("Entregue", "Delivered"),
  };
  const { version } = job;
  const url = "/studio/projects/" + job.id + "/";
  const open = ["REVIEW", "CHANGES"].includes(job.status);
  const deliver = job.status === "APPROVED";
  return (
    <article className="panel stack">
      <div className="row wrap">
        <span className="badge gold">{status[job.status]}</span>
        <small>
          {t("Prazo", "Due")} · {br(job.due)}
        </small>
      </div>
      {admin && (
        <small>
          {job.client?.name} · {job.client?.email}
        </small>
      )}
      <h2>
        {job.title} · V{version}
      </h2>
      <div>
        <small>{t("Escopo combinado", "Agreed scope")}</small>
        <p>{job.brief}</p>
      </div>
      <div className="flex">
        <a className="btn" target="_blank" rel="noreferrer" href={job.preview}>
          {t("Abrir prévia", "Open preview")} ↗
        </a>
        {job.delivery && (
          <a
            className="btn primary"
            target="_blank"
            rel="noreferrer"
            href={job.delivery}
          >
            {t("Entrega final", "Final files")} ↗
          </a>
        )}
        {!admin && open && (
          <button
            className="btn primary"
            disabled={busy}
            onClick={() => {
              if (
                confirm(
                  t(
                    "Aprovar esta versão para entrega final?",
                    "Approve this version for final delivery?",
                  ),
                )
              )
                void run(
                  () => api.post(url + "approve", { version }),
                  t("Versão aprovada.", "Version approved."),
                );
            }}
          >
            {t("Aprovar versão", "Approve version")}
          </button>
        )}
      </div>
      {!admin && open && (
        <details>
          <summary>{t("Pedir ajuste", "Request changes")}</summary>
          <form
            className="stack mt"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget,
                { second, message } = fields(form);
              void run(
                async () => {
                  await api.post(url + "feedback", {
                    version,
                    second: Number(second),
                    message,
                  });
                  form.reset();
                },
                t("Ajuste enviado.", "Request sent."),
              );
            }}
          >
            <label>
              {t(
                "Posição em segundos (0 para um comentário geral)",
                "Time in seconds (0 for general feedback)",
              )}
              <input
                name="second"
                type="number"
                defaultValue={0}
                min={0}
                max={86400}
                required
              />
            </label>
            <label>
              {t("O que precisa mudar?", "What should change?")}
              <textarea name="message" maxLength={1800} required />
            </label>
            <button className="btn" disabled={busy}>
              {t("Enviar ajuste", "Send feedback")}
            </button>
          </form>
        </details>
      )}
      {admin && !job.delivery && (
        <form
          className="stack"
          key={version}
          onSubmit={(e) => {
            e.preventDefault();
            const link = fields(e.currentTarget).link;
            if (
              confirm(
                deliver
                  ? "Liberar este arquivo para o cliente?"
                  : "Enviar uma nova versão para o cliente revisar?",
              )
            )
              void run(
                () =>
                  api.patch(url + (deliver ? "deliver" : "version"), {
                    version,
                    url: link,
                  }),
                "Projeto atualizado.",
              );
          }}
        >
          <label>
            {deliver ? "Link da entrega final" : "Link da nova prévia"}
            <input
              name="link"
              type="url"
              placeholder="https://"
              pattern="https://.+"
              maxLength={2048}
              required
            />
          </label>
          <button className="btn primary" disabled={busy}>
            {deliver ? "Liberar entrega" : "Enviar versão " + (version + 1)}
          </button>
        </form>
      )}
      {notice && (
        <div className="adminNote" role="status">
          {notice}
        </div>
      )}
      {job.feedback.length > 0 && (
        <div>
          <h3>{t("Histórico de ajustes", "Review history")}</h3>
          {job.feedback.map((n) => (
            <div key={n.id} className="comment">
              <small>
                V{n.version} · {Math.floor(n.second / 60)}:
                {String(n.second % 60).padStart(2, "0")}
              </small>
              <p>{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

export function Client({
  name,
  page = "home",
}: {
  name?: string;
  page?: string;
}) {
  const t = useText();
  const { data, error, reload } = useData<ClientData>("/studio/client");
  const labels: Record<string, string> = {
    home: t("Olá, ", "Hello, ") + (name?.split(" ")[0] ?? "") + "!",
    projects: t("Meus projetos", "My projects"),
    agenda: t("Reuniões", "Meetings"),
    orders: t("Minhas compras", "Purchases"),
  };
  const statuses: Record<string, string> = {
    PENDING: t("Pendente", "Pending"),
    APPROVED: t("Confirmada", "Confirmed"),
    DECLINED: t("Recusada", "Declined"),
  };
  if (!data)
    return error ? (
      <button className="adminNote" onClick={reload}>
        {error} ↻
      </button>
    ) : (
      <p>{t("Carregando…", "Loading…")}</p>
    );
  const home = page === "home";
  const reviews = (
    <div className="stack">
      {data.projects.slice(0, home ? 1 : undefined).map((job) => (
        <Review key={job.id} job={job} reload={reload} />
      ))}
      {!data.projects.length && (
        <div className="panel stack">
          <h2>{labels.projects}</h2>
          <p>
            {t(
              "Quando a primeira prévia estiver pronta, você poderá revisá-la aqui.",
              "When your first preview is ready, you’ll be able to review it here.",
            )}
          </p>
          <Link to="/portfolio" className="tool gold">
            {t("Ver portfólio", "View work")} ↗
          </Link>
        </div>
      )}
      {home && !!data.projects.length && (
        <Link className="tool gold" to="/dashboard/projetos">
          {t("Ver todos os projetos", "All projects")} →
        </Link>
      )}
    </div>
  );
  const meetings = (
    <section className="panel stack">
      <h2>{t("Pedidos de reunião", "Meeting requests")}</h2>
      <small>
        {t(
          "Pedidos feitos com esta conta. Horários no seu fuso. Aguarde minha confirmação.",
          "Requests made from this account. Times are local to you. Please wait for my confirmation.",
        )}
      </small>
      {!data.meetings.length && (
        <p>{t("Nenhum pedido registrado.", "No requests yet.")}</p>
      )}
      {data.meetings.slice(0, home ? 3 : undefined).map((m) => (
        <div className="band wrap" key={m.id}>
          <div>
            <b>{m.subject || t("Conversa", "Call")}</b>
            <small>{clock(m.start)}</small>
          </div>
          <span className="badge">{statuses[m.status]}</span>
        </div>
      ))}
      {home && (
        <Link to="/dashboard/agenda" className="tool gold">
          {t("Histórico de pedidos", "Request history")} →
        </Link>
      )}
    </section>
  );
  const orders = (
    <section className="panel stack">
      <h2>{t("Compras vinculadas", "Linked purchases")}</h2>
      {!data.orders.length && (
        <p>
          {t(
            "Você ainda não tem compras vinculadas à sua conta.",
            "There are no purchases linked to your account yet.",
          )}
        </p>
      )}
      {data.orders.slice(0, home ? 3 : undefined).map((o) => (
        <div className="band wrap" key={o.id}>
          <div>
            <b>{o.label}</b>
            <small>{br(o.soldAt)}</small>
          </div>
          <b>{money(o.amount, o.currency)}</b>
        </div>
      ))}
      <div className="flex">
        <Link className="btn primary slim" to="/products">
          {t("Abrir loja", "Open shop")} ↗
        </Link>
        {home ? (
          <Link className="tool" to="/dashboard/compras">
            {labels.orders} →
          </Link>
        ) : (
          <a
            className="tool gold"
            target="_blank"
            rel="noreferrer"
            href="https://gumroad.com/library"
          >
            {t("Biblioteca Gumroad", "Gumroad library")} ↗
          </a>
        )}
      </div>
      {!home && (
        <small>
          {t(
            "Use o e-mail de compra para acessar o produto no Gumroad ou na Hotmart. A vinculação aqui é manual.",
            "Access your files on Gumroad or Hotmart using your purchase email. Orders are linked here manually.",
          )}
        </small>
      )}
    </section>
  );
  return (
    <>
      <div className="row wrap">
        <div>
          <h1>{labels[page]}</h1>
          {home && (
            <p>
              {t(
                "Acompanhe seus projetos, reuniões e compras.",
                "Track your projects, meetings and purchases.",
              )}
            </p>
          )}
        </div>
        <Link className="btn slim" to="/agendar">
          {t("Agendar conversa", "Book a call")} ↗
        </Link>
      </div>
      {home ? (
        <div className="cols">
          {reviews}
          <div className="stack">
            {meetings}
            {orders}
          </div>
        </div>
      ) : page === "orders" ? (
        orders
      ) : page === "agenda" ? (
        meetings
      ) : (
        reviews
      )}
    </>
  );
}

export function Projects() {
  const accounts = useData<Account[]>("/studio/clients");
  const { data, error, reload } = useData<Job[]>("/studio/projects");
  const { run, busy, notice } = useAction(reload);
  const [filter, set] = useState("");
  const matching = data?.filter(
    (j) => !filter || String(j.client?.id) === filter,
  );
  return (
    <>
      <div className="row wrap">
        <div>
          <h1>Clientes e projetos</h1>
          <p>Envie prévias, acompanhe revisões e libere entregas aprovadas.</p>
        </div>
      </div>
      <div className="stack">
        <div className="panel stack">
          <label>
            Cliente
            <select value={filter} onChange={(e) => set(e.target.value)}>
              <option value="">Todos os clientes</option>
              {accounts.data?.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} · {a.email}
                </option>
              ))}
            </select>
          </label>
          {accounts.error && (
            <button onClick={accounts.reload}>{accounts.error} ↻</button>
          )}
          {!accounts.data?.length && (
            <p>
              O cliente precisa criar uma conta no site para receber prévias.
            </p>
          )}
          {filter ? (
            <details key={filter}>
              <summary>+ Novo projeto para este cliente</summary>
              <form
                className="stack mt"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const payload = { ...fields(form), clientId: Number(filter) };
                  void run(async () => {
                    await api.post("/studio/projects", payload);
                    form.reset();
                  }, "Prévia enviada ao portal.");
                }}
              >
                <div className="cols">
                  <label>
                    Projeto
                    <input name="title" maxLength={120} required />
                  </label>
                  <label>
                    Prazo
                    <input type="date" name="due" required />
                  </label>
                </div>
                <label>
                  Escopo e entregas
                  <textarea
                    placeholder="Formatos, quantidade de vídeos e rodadas de ajustes incluídas"
                    name="brief"
                    maxLength={1800}
                    required
                  />
                </label>
                <label>
                  Link privado da primeira prévia
                  <input
                    type="url"
                    name="preview"
                    placeholder="https://"
                    maxLength={2048}
                    pattern="https://.+"
                    required
                  />
                </label>
                <small>
                  Confira o e-mail do cliente e limite o acesso ao arquivo na
                  plataforma de hospedagem.
                </small>
                <button className="btn primary" disabled={busy}>
                  Publicar prévia no portal
                </button>
              </form>
            </details>
          ) : (
            <small>Selecione uma conta para cadastrar um projeto.</small>
          )}
          {notice && <p role="status">{notice}</p>}
        </div>
        {error ? (
          <button onClick={reload}>{error} ↻</button>
        ) : !matching ? (
          <p>Carregando…</p>
        ) : !matching.length ? (
          <p>Nenhum projeto encontrado.</p>
        ) : (
          <div className="cols">
            {matching.map((job) => (
              <Review key={job.id} job={job} reload={reload} admin />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
