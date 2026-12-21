import { useState } from "react";
import { api } from "../services/api";
import {
  br,
  money,
  today,
  useData,
  useAction,
  fields,
  type Account,
} from "./data";

type Sale = {
  id: number;
  reference: string;
  label: string;
  amount: number;
  cost: number;
  currency: string;
  soldAt: string;
  channel: string;
};
const channels = [
  "Dropshipping",
  "Plugins",
  "Presets e LUTs",
  "Cursos",
  "Marketing",
  "Edição e VFX",
  "Websites",
  "Outros",
];
const currencies = ["BRL", "USD", "EUR"];
const sum = (rows: Sale[], k: "amount" | "cost" = "amount") =>
  rows.reduce((a, b) => a + b[k], 0);
function exportCSV(rows: Sale[], month: string, currency: string) {
  const quote = (s: string) =>
    '"' + (/^\s*[=@+-]/.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"';
  const decimal = (n: number) => (n / 100).toFixed(2).replace(".", ",");
  const file = [
    [
      "Data",
      "Origem",
      "Descrição",
      "Moeda",
      "Venda",
      "Custos diretos",
      "Saldo",
      "Referência",
    ].join(";"),
    ...rows.map((s) =>
      [
        s.soldAt,
        quote(s.channel),
        quote(s.label),
        s.currency,
        decimal(s.amount),
        decimal(s.cost),
        decimal(s.amount - s.cost),
        quote(s.reference),
      ].join(";"),
    ),
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\uFEFF" + file], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "sowe-" + month + "-" + currency + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function cents(value: string) {
  const v = value.trim().replace(",", ".");
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(v) || Number(v) > 20000000)
    throw new Error(
      "Confira os valores. Use até duas casas decimais, sem símbolo ou separador de milhar.",
    );
  return Math.round(Number(v) * 100);
}
function batch(raw: string) {
  const lines = raw.trim().split(/\r?\n/);
  if (lines.length > 100) throw new Error("Limite de 100 vendas por vez.");
  return lines.map((line, i) => {
    const parts = line.split("\t").map((s) => s.trim());
    const [soldAt, reference, channel, label, currency, amount, cost] = parts;
    if (
      parts.length !== 7 ||
      !channels.includes(channel) ||
      !currencies.includes(currency) ||
      !reference ||
      !label ||
      !/^\d{4}-\d{2}-\d{2}$/.test(soldAt)
    )
      throw new Error("Confira as sete colunas na linha " + (i + 1) + ".");
    return {
      soldAt,
      reference,
      channel,
      label,
      currency,
      amount: cents(amount),
      cost: cents(cost),
    };
  });
}
export default function Sales() {
  const [month, changeMonth] = useState(today().slice(0, 7)),
    [currency, changeCurrency] = useState("BRL"),
    [channel, filter] = useState("");
  const accounts = useData<Account[]>("/studio/clients");
  const { data, error, reload } = useData<Sale[]>(
    "/studio/sales?month=" + month,
  );
  const { run, notice, busy } = useAction(reload);
  const [receipt, setReceipt] = useState("");
  const rows = (data ?? []).filter(
    (s) => s.currency === currency && (!channel || channel === s.channel),
  );
  const gross = sum(rows),
    cost = sum(rows, "cost");
  const totals = channels
    .map((name) => ({
      name,
      total: sum(rows.filter((s) => s.channel === name)),
    }))
    .filter((x) => x.total > 0)
    .sort((a, b) => b.total - a.total);
  const lastDay = new Date(
    Number(month.slice(0, 4)),
    Number(month.slice(5)),
    0,
  ).getDate();
  const weeks = Array.from({ length: Math.ceil(lastDay / 7) }, (_, i) =>
    sum(
      rows.filter(
        (r) => Math.floor((Number(r.soldAt.slice(-2)) - 1) / 7) === i,
      ),
    ),
  );
  const cash = (n: number) => money(n, currency);
  async function save(form: HTMLFormElement, many = false) {
    setReceipt("");
    const f = fields(form);
    await run(async () => {
      const sales = many
        ? batch(f.rows)
        : [
            {
              ...f,
              clientId: f.clientId ? Number(f.clientId) : undefined,
              amount: cents(f.amount),
              cost: cents(f.cost),
            },
          ];
      const { data } = await api.post<{ count: number }>("/studio/sales", {
        sales,
      });
      setReceipt(
        data.count +
          " de " +
          sales.length +
          " venda(s) registrada(s). Referências repetidas foram ignoradas.",
      );
      if (!many) {
        changeMonth(f.soldAt.slice(0, 7));
        changeCurrency(f.currency);
        filter("");
      }
      form.reset();
    }, "");
  }
  return (
    <div className="stack">
      <div className="row wrap">
        <div>
          <h1>Vendas</h1>
          <p>
            Somente pagamentos confirmados lançados no painel. Cada moeda tem
            seu próprio relatório.
          </p>
        </div>
        <button
          className="btn slim"
          disabled={!rows.length}
          onClick={() => exportCSV(rows, month, currency)}
        >
          Exportar CSV ↓
        </button>
      </div>
      <div className="panel stack">
        <details>
          <summary>+ Registrar venda</summary>
          <form
            className="stack mt"
            onSubmit={(e) => {
              e.preventDefault();
              void save(e.currentTarget);
            }}
          >
            <div className="cols">
              <label>
                Data
                <input
                  name="soldAt"
                  type="date"
                  defaultValue={today()}
                  required
                />
              </label>
              <label>
                Referência única
                <input
                  name="reference"
                  placeholder="Gumroad-ID, Shopify-ID ou contrato-parcela"
                  maxLength={125}
                  required
                />
              </label>
              <label>
                Origem
                <select name="channel" defaultValue={channel || channels[0]}>
                  {channels.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Descrição
                <input name="label" maxLength={140} required />
              </label>
              <label>
                Moeda
                <select name="currency" defaultValue={currency}>
                  {currencies.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Venda bruta
                <input
                  name="amount"
                  inputMode="decimal"
                  placeholder="0,00"
                  required
                />
              </label>
              <label>
                Custos diretos e taxas
                <input
                  name="cost"
                  inputMode="decimal"
                  defaultValue="0"
                  required
                />
              </label>
              <label>
                Vincular ao portal do comprador
                <select name="clientId">
                  <option value="">Sem vínculo</option>
                  {accounts.data?.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} · {a.email}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {accounts.error && <p>{accounts.error}</p>}
            <small>
              Confira a identidade do comprador antes de vincular. O cliente vê
              a descrição e o valor bruto.
            </small>
            <button className="btn primary" disabled={busy}>
              Registrar venda
            </button>
          </form>
        </details>
        <details>
          <summary>Importar de uma planilha</summary>
          <form
            className="stack mt"
            onSubmit={(e) => {
              e.preventDefault();
              void save(e.currentTarget, true);
            }}
          >
            <p>
              Organize os pagamentos confirmados em sete colunas. Copie até 100
              linhas sem cabeçalho e cole abaixo. Use uma referência única por
              pagamento. O lote não vincula contas de clientes.
            </p>
            <label>
              Data (AAAA-MM-DD) · Referência · Origem · Descrição · Moeda ·
              Venda bruta · Custos
              <textarea
                name="rows"
                placeholder="Cole as células separadas por tabulações"
                required
              />
            </label>
            <small>
              Origens aceitas — {channels.join(", ")}. Moedas —{" "}
              {currencies.join(", ")}. Valores sem separador de milhar.
            </small>
            <button className="btn primary" disabled={busy}>
              Importar vendas
            </button>
          </form>
        </details>
        {(notice || receipt) && (
          <div role="status" className="adminNote">
            {notice || receipt}
          </div>
        )}
      </div>
      <div className="stats">
        <label>
          Mês
          <input
            type="month"
            value={month}
            onChange={(e) => {
              if (e.target.value) changeMonth(e.target.value);
            }}
          />
        </label>
        <label>
          Origem
          <select value={channel} onChange={(e) => filter(e.target.value)}>
            <option value="">Todas</option>
            {channels.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Moeda
          <select
            value={currency}
            onChange={(e) => changeCurrency(e.target.value)}
          >
            {currencies.map((c) => (
              <option key={c} value={c}>
                {c} ({data?.filter((s) => s.currency === c).length ?? "…"})
              </option>
            ))}
          </select>
        </label>
      </div>
      {error ? (
        <button onClick={reload}>{error} ↻</button>
      ) : !data ? (
        <p>Carregando…</p>
      ) : (
        <>
          <div className="stats">
            {[
              ["Vendas brutas", gross],
              ["Custos diretos", cost],
              ["Saldo após custos diretos", gross - cost],
            ].map(([k, v]) => (
              <div key={k} className="panel">
                <small>{k}</small>
                <b className="value">{cash(Number(v))}</b>
              </div>
            ))}
          </div>
          {!rows.length ? (
            <p>Nenhuma venda neste período, moeda e origem.</p>
          ) : (
            <>
              <div className="salegrid">
                <div className="panel">
                  <h2>Faturamento por período</h2>
                  <small>Dias do mês · {currency}</small>
                  <div className="chart">
                    {weeks.map((v, i) => (
                      <div key={i} title={cash(v)}>
                        <b>
                          {(v / 100).toLocaleString("pt-BR", {
                            notation: "compact",
                            maximumFractionDigits: 2,
                          })}
                        </b>
                        <div
                          className="column"
                          style={{
                            height: (v / Math.max(1, ...weeks)) * 70 + "%",
                          }}
                        />
                        <small>
                          {1 + i * 7}–{Math.min((i + 1) * 7, lastDay)}
                        </small>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="panel stack">
                  <h2>Por origem</h2>
                  {totals.map((x) => (
                    <div className="stack mini" key={x.name}>
                      <div className="row wrap">
                        <small>{x.name}</small>
                        <b>{cash(x.total)}</b>
                      </div>
                      <div className="meter">
                        <span
                          style={{ width: (100 * x.total) / gross + "%" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="panel stack">
                <h2>{rows.length} lançamento(s)</h2>
                <div className="scroll">
                  <table>
                    <thead>
                      <tr>
                        {[
                          "Data",
                          "Origem",
                          "Descrição",
                          "Venda",
                          "Custo",
                          "Saldo",
                          "Ação",
                        ].map((n) => (
                          <th key={n}>{n}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((s) => (
                        <tr key={s.id}>
                          <td>{br(s.soldAt)}</td>
                          <td>{s.channel}</td>
                          <td>
                            {s.label}
                            <br />
                            <small>{s.reference}</small>
                          </td>
                          <td>{cash(s.amount)}</td>
                          <td>{cash(s.cost)}</td>
                          <td>{cash(s.amount - s.cost)}</td>
                          <td>
                            <button
                              className="danger"
                              disabled={busy}
                              onClick={() => {
                                if (
                                  confirm(
                                    "Excluir o lançamento " +
                                      s.reference +
                                      " e seu vínculo com o portal? Isso não reembolsa a compra.",
                                  )
                                )
                                  void run(
                                    () => api.delete("/studio/sales/" + s.id),
                                    "Lançamento excluído.",
                                  );
                              }}
                            >
                              Excluir
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
