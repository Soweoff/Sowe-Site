import { useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { clock, useText } from "../studio/data";
import { useEffect, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { api } from "../services/api";
import { formatDay, formatLong } from "../services/bookingFormat";
import "../styles/style.css";
import { usePageTitle } from "../services/usePageTitle";

interface DaySlots {
  date: string;
  times: string[];
}

interface SlotsResponse {
  days: DaySlots[];
}

function errorMessage(err: unknown): string {
  if (isAxiosError(err)) {
    if (!err.response) {
      return "Não foi possível conectar ao servidor. Ele pode estar iniciando (leva até 1 minuto). Tente novamente.";
    }
    if (err.response.status === 409) {
      return "Esse horário acabou de ser reservado. Escolha outro.";
    }
    if (err.response.status === 429) {
      return "Muitas tentativas. Tente de novo mais tarde ou chame no WhatsApp.";
    }
    const msg = err.response.data?.message;
    if (Array.isArray(msg)) return msg.join(" ");
    if (typeof msg === "string") return msg;
  }
  return "Não foi possível enviar o pedido. Tente novamente.";
}

export default function Booking() {
  const { token } = useAuth();
  const [params] = useSearchParams();
  const t = useText();
  usePageTitle(t("Agendar uma conversa", "Book a call"));

  const [days, setDays] = useState<DaySlots[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [subject, setSubject] = useState(
    (params.get("assunto") ?? "").slice(0, 500),
  );
  const [website, setWebsite] = useState(""); // campo-isca (robôs preenchem)

  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [sent, setSent] = useState("");

  async function loadSlots() {
    try {
      setLoading(true);
      setLoadError("");
      const res = await api.get<SlotsResponse>("/booking/slots");
      setDays(res.data.days);
    } catch (err) {
      setLoadError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSlots();
  }, []);

  const times = days.find((d) => d.date === date)?.times ?? [];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!date || !time) return;

    try {
      setSending(true);
      setFormError("");
      const result = await api.post(token ? "/booking/mine" : "/booking", {
        name,
        contact,
        subject: subject || undefined,
        start: `${date}T${time}`,
        website,
      });
      setUnconfirmed(Boolean(result.data?.warning));
      setSent(t(formatLong(`${date}T${time}`), clock(`${date}T${time}`)));
    } catch (err) {
      setFormError(
        t(
          errorMessage(err),
          isAxiosError(err) && err.response?.status === 409
            ? "That time is no longer available. Choose another."
            : "Could not send your request. Please try again.",
        ),
      );
      if (isAxiosError(err) && err.response?.status === 409) {
        setTime("");
        loadSlots();
      }
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <section className="booking-section">
        <div className="booking-container">
          <div className="booking-card booking-done">
            <h2>{t("Pedido enviado!", "Request sent!")}</h2>
            <p>
              {t("Você pediu uma conversa para", "You requested a meeting for")}{" "}
              <strong>{sent}</strong>.
            </p>
            {unconfirmed ? (
              <p role="alert">
                {t(
                  "Seu pedido foi recebido, mas não consegui confirmar os dados de contato na agenda. Fale com a Sowe Studio para confirmar o horário. Não precisa reenviar o pedido.",
                  "Request received. Please contact Sowe Studio to confirm your details. No need to resubmit.",
                )}
              </p>
            ) : (
              <p>
                {t(
                  "Vou analisar e confirmar pelo contato que você informou. O horário só fica garantido depois da minha confirmação.",
                  "I’ll confirm via the contact you provided. Your time is pending until then.",
                )}
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="booking-section">
      <div className="booking-container">
        <h2 className="portfolio-title">
          {t("Agendar uma conversa", "Book a call")}
        </h2>
        <p className="portfolio-subtitle">
          {t(
            "Escolha um horário para falarmos sobre o seu projeto. Cada conversa dura 1 hora e é confirmada por mim.",
            "Choose a time to discuss your project. Calls last an hour and require my confirmation.",
          )}
        </p>

        {loading && (
          <p className="booking-note">
            {t("Carregando horários…", "Loading available times…")}
          </p>
        )}

        {loadError && (
          <p className="booking-note booking-error">
            {loadError}{" "}
            <button type="button" className="btn-secondary" onClick={loadSlots}>
              {t("Tentar de novo", "Retry")}
            </button>
          </p>
        )}

        {!loading && !loadError && days.length === 0 && (
          <p className="booking-note">
            {t(
              "Não há horários livres nos próximos dias. Chame no WhatsApp.",
              "No times available. Contact me on WhatsApp.",
            )}
          </p>
        )}

        {days.length > 0 && (
          <div className="booking-card">
            <h3 className="booking-step">
              {t("1. Escolha o dia", "1. Choose a day")}
            </h3>
            <div className="booking-days">
              {days.map((d) => (
                <button
                  key={d.date}
                  type="button"
                  className={`booking-chip${date === d.date ? " active" : ""}`}
                  aria-pressed={date === d.date}
                  onClick={() => {
                    setDate(d.date);
                    setTime("");
                  }}
                >
                  {t(
                    formatDay(d.date),
                    new Date(d.date + "T12:00").toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    }),
                  )}
                </button>
              ))}
            </div>

            {date && (
              <>
                <h3 className="booking-step">
                  {t("2. Escolha o horário", "2. Choose a time")}
                </h3>
                <div className="booking-days">
                  {times.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`booking-chip${time === t ? " active" : ""}`}
                      aria-pressed={time === t}
                      onClick={() => setTime(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <p className="booking-note">
                  {t("Horário de Brasília.", "São Paulo time (UTC−3).")}{" "}
                  {time && (
                    <strong>
                      {t("No seu fuso", "Your local time")} ·{" "}
                      {clock(date + "T" + time)}
                    </strong>
                  )}
                </p>
              </>
            )}

            {date && time && (
              <form onSubmit={handleSubmit} className="booking-form">
                <h3 className="booking-step">
                  {t("3. Seus dados", "3. Your details")}
                </h3>

                <input
                  type="text"
                  placeholder={t("Seu nome", "Your name")}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={80}
                />
                <input
                  type="text"
                  placeholder={t(
                    "WhatsApp (com DDD) ou e-mail",
                    "WhatsApp (with country code) or email",
                  )}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  required
                  maxLength={120}
                />
                <textarea
                  placeholder={t(
                    "Sobre o que você quer conversar? (opcional)",
                    "Tell me about your project (optional)",
                  )}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  maxLength={500}
                  rows={3}
                />

                {/* Campo-isca: invisível para pessoas. */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="booking-trap"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />

                {formError && (
                  <p className="booking-note booking-error">{formError}</p>
                )}

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={sending}
                >
                  {sending
                    ? t("Enviando...", "Sending...")
                    : t(
                        `Pedir ${formatDay(date)} às ${time}`,
                        `Request · ${clock(date + "T" + time)}`,
                      )}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
