import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import Users from "./Users";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import listPlugin from "@fullcalendar/list";
import rrulePlugin from "@fullcalendar/rrule";
import ptBrLocale from "@fullcalendar/core/locales/pt-br";

import type { EventClickArg } from "@fullcalendar/core";
import {
  calendarError,
  useZohoCalendar,
  type CalendarKey,
  type CalendarEvent,
  type ReminderAction,
} from "../services/useZohoCalendar";

type SelectedEvent = CalendarEvent & {
  date: string;
  time: string;
  detailError?: string;
  fetching?: boolean;
};

export default function Dashboard() {
  const { logout } = useAuth();

  const [selectedCalendar, setSelectedCalendar] = useState<CalendarKey>("tnk_store");

  const { events, datesSet, reload, error } = useZohoCalendar(selectedCalendar);
  const [reminderChanged, setReminderChanged] = useState(false);
  const [attendeeChanged, setAttendeeChanged] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SelectedEvent | null>(null);
  const [editEventId, setEditEventId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  // Se o detalhe chegar durante a edição, preserve os campos já alterados.
  const [descriptionDraft, setDescription] = useState<string>();
  const [statusDraft, setStatus] = useState<string>();
  const description = descriptionDraft ?? selectedEvent?.description ?? "";
  const status = statusDraft ?? selectedEvent?.status ?? "Agendado";
  const notesUnavailable = Boolean(selectedEvent?.fetching || selectedEvent?.detailError);
  const [loading, setLoading] = useState(false);

  const [isRecurring, setIsRecurring] = useState(false);
  const [repeatUntil, setRepeatUntil] = useState("");
  const [daysOfWeek, setDaysOfWeek] = useState<string[]>([]);

  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderAction, setReminderAction] = useState<ReminderAction>("notification");
  const [reminderMinutes, setReminderMinutes] = useState(5);
  const [notifyPersonal, setNotifyPersonal] = useState(true);
  const [attendeeEmail, setAttendeeEmail] = useState("");

  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth <= 768;
  });

  const daysOptions = [
    { label: "Seg", value: "MO" },
    { label: "Ter", value: "TU" },
    { label: "Qua", value: "WE" },
    { label: "Qui", value: "TH" },
    { label: "Sex", value: "FR" },
    { label: "Sáb", value: "SA" },
    { label: "Dom", value: "SU" },
  ];

  useEffect(() => {
    function handleResize() {
      setIsMobile(window.innerWidth <= 768);
    }

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const resetNotificationFields = () => {
    setReminderEnabled(true);
    setReminderAction("notification");
    setReminderMinutes(5);
    setNotifyPersonal(true);
    setAttendeeEmail("");
  };

  const loadDescription = async (row: SelectedEvent) => {
    const selection = { ...row, fetching: true, detailError: undefined };
    setSelectedEvent(selection);
    try {
      const { data } = await api.get<CalendarEvent>(
        `/zoho/events/${encodeURIComponent(row.id)}`,
        { params: { calendar: row.calendar }, timeout: 12000 },
      );
      if (data.id !== row.id || data.calendar !== row.calendar) {
        throw new Error("Evento diferente do solicitado.");
      }
      // Não substituir os dados da lista ou o rascunho por uma resposta tardia.
      setSelectedEvent((current) =>
        current === selection
          ? {
              ...selection,
              fetching: false,
              description: data.description ?? "",
              status: data.status || row.status,
              etag: row.etag ?? data.etag,
            }
          : current,
      );
    } catch (err) {
      const detailError = calendarError(err, "Não foi possível consultar a descrição.");
      setSelectedEvent((current) =>
        current === selection ? { ...selection, fetching: false, detailError } : current,
      );
    }
  };

  const handleEventClick = ({ event }: EventClickArg) => {
    const row = events.find((item) => item.id === event.id);
    if (!event.start || !row) return;
    const date = event.start.toLocaleDateString("pt-BR");
    const time = event.allDay
      ? "Dia todo"
      : event.start.toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        });
    const known =
      row.descriptionLoaded ??
      (Boolean(row.description) && row.description !== "Sem descrição adicional");
    const selection = { ...row, date, time };
    if (known) setSelectedEvent(selection);
    else void loadDescription({ ...selection, description: undefined });
    setIsViewModalOpen(true);
  };

  const openCreateModal = () => {
    setSelectedEvent(null);
    setEditEventId(null);
    setTitle("");
    setStart("");
    setEnd("");
    setDescription("");
    setStatus("Não iniciado");
    setIsRecurring(false);
    setRepeatUntil("");
    setDaysOfWeek([]);
    resetNotificationFields();
    setIsFormModalOpen(true);
  };

  const openEditModal = () => {
    if (!selectedEvent || loading) return;
    setIsViewModalOpen(false);
    setEditEventId(selectedEvent.id);

    setTitle(selectedEvent.title);
    // Para uma série, conservar o início original ao editar uma ocorrência.
    setStart(selectedEvent.start?.slice(0, 16) ?? "");
    setEnd(selectedEvent.end?.slice(0, 16) ?? "");
    setDescription(undefined);
    setStatus(undefined);

    setIsRecurring(false);
    setRepeatUntil("");
    setDaysOfWeek([]);
    const reminder = selectedEvent.reminders?.[0];
    setReminderChanged(false);
    setReminderEnabled(Boolean(reminder));
    setReminderAction(reminder?.action ?? "notification");
    setReminderMinutes(Math.abs(Number(reminder?.minutes ?? 5)));
    const attendee = selectedEvent.attendees?.find((a) => a.role !== "organizer");
    setAttendeeChanged(false);
    setNotifyPersonal(Boolean(attendee));
    setAttendeeEmail(attendee?.email ?? "");
    setIsFormModalOpen(true);
  };

  const datesChanged =
    !editEventId ||
    start !== (selectedEvent?.start?.slice(0, 16) ?? "") ||
    end !== (selectedEvent?.end?.slice(0, 16) ?? "");

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();

    if (isRecurring && daysOfWeek.length === 0 && !editEventId) {
      alert("Selecione ao menos um dia da semana para repetir.");
      return;
    }

    setLoading(true);

    try {
      // O Zoho armazena status e descrição juntos. Omitir os dois se não
      // foram editados, inclusive quando a consulta falhou ou ainda está em curso.
      const notesChanged =
        !editEventId ||
        (!notesUnavailable &&
          (description !== (selectedEvent?.description ?? "") ||
            status !== selectedEvent?.status));
      const payload = {
        ...(!editEventId || title !== selectedEvent?.title ? { title } : {}),
        ...(datesChanged ? { start, end } : {}),
        ...(notesChanged ? { description, status } : {}),
        ...(editEventId
          ? { etag: selectedEvent?.etag }
          : { isRecurring, repeatUntil, daysOfWeek }),
        ...(!editEventId || reminderChanged
          ? { reminderEnabled, reminderAction, reminderMinutes }
          : {}),
        ...(!editEventId || attendeeChanged
          ? { notifyPersonal, attendeeEmail: attendeeEmail.trim() || undefined }
          : {}),
      };

      const result = editEventId
        ? await api.put(`/zoho/events/${encodeURIComponent(editEventId)}`, payload, {
            params: {
              calendar: selectedEvent?.calendar,
              onDate: selectedEvent?.start?.slice(0, 10),
            },
          })
        : await api.post("/zoho/events", payload, {
            params: { calendar: selectedCalendar },
          });

      if (result.data?.warning) alert(result.data.warning);
      setIsFormModalOpen(false);
      reload();
    } catch (error) {
      alert(calendarError(error, "Erro ao salvar o evento."));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!selectedEvent || loading) return;
    if (
      !window.confirm(
        selectedEvent.rrule
          ? "Deletar toda a série de agendamentos? Esta ação não pode ser desfeita."
          : "Tem certeza que deseja deletar este agendamento? Esta ação não pode ser desfeita.",
      )
    ) {
      return;
    }

    setLoading(true);
    try {
      await api.delete(`/zoho/events/${encodeURIComponent(selectedEvent.id)}`, {
        params: {
          calendar: selectedEvent.calendar,
          etag: selectedEvent.etag,
          onDate: selectedEvent.start?.slice(0, 10),
        },
      });

      setIsViewModalOpen(false);
      reload();
    } catch (error) {
      alert(calendarError(error, "Erro ao deletar o evento."));
    } finally {
      setLoading(false);
    }
  };

  const notesNotice = selectedEvent?.fetching ? (
    <span role="status">Consultando o Zoho…</span>
  ) : selectedEvent?.detailError ? (
    <div role="alert">
      <span>Descrição indisponível. {selectedEvent.detailError}</span>
      <button
        type="button"
        style={closeButtonStyle}
        onClick={() => void loadDescription(selectedEvent)}
      >
        Tentar novamente
      </button>
    </div>
  ) : null;

  return (
    <div className="dashboard-container calendar-page">
      <div className="dashboard-topbar">
        <h1 className="dashboard-title">Painel do Administrador</h1>

        <Link to="/admin/agendamentos" className="btn-secondary">
          Pedidos
        </Link>

        <Link to="/admin/tarefas" className="btn-secondary">
          Missões
        </Link>

        <Link to="/admin/meta" className="btn-secondary">
          Meta
        </Link>

        <Link to="/admin/metrics" className="btn-secondary">
          Métricas
        </Link>

        <button onClick={logout} className="dashboard-danger-button">
          Sair do Sistema
        </button>
      </div>

      <div className="calendar-wrapper calendar-card">
        <div className="calendar-toolbar-card">
          <div>
            <h2>Gestão de Agendamentos</h2>

            <p>
              Calendário ativo:{" "}
              <strong>
                {selectedCalendar === "tnk_store" ? "TNK STORE" : "Sowe Studio"}
              </strong>
            </p>

            <select
              value={selectedCalendar}
              onChange={(e) => setSelectedCalendar(e.target.value as CalendarKey)}
              className="calendar-select"
            >
              <option value="tnk_store">TNK STORE</option>
              <option value="personal">Sowe Studio</option>
            </select>
          </div>

          <button onClick={openCreateModal} className="calendar-primary-button">
            + Novo Agendamento
          </button>
        </div>

        <div className="calendar-legend">
          <span>
            <i style={{ background: "#64748b" }} /> Não iniciado
          </span>

          <span>
            <i style={{ background: "#f59e0b" }} /> Em andamento
          </span>

          <span>
            <i style={{ background: "#22c55e" }} /> Feito
          </span>

          <span>
            <i style={{ background: "#6c63ff" }} /> Agendado
          </span>
        </div>

        {error && (
          <p role="alert">
            {error} <button onClick={reload}>Tentar novamente</button>
          </p>
        )}
        <div className="calendar-scroll-area">
          <FullCalendar
            key={isMobile ? "mobile-list-calendar" : "desktop-month-calendar"}
            plugins={[dayGridPlugin, listPlugin, rrulePlugin]}
            locales={[ptBrLocale]}
            locale="pt-br"
            initialView={isMobile ? "listWeek" : "dayGridMonth"}
            height={isMobile ? "auto" : 720}
            contentHeight="auto"
            expandRows={!isMobile}
            dayMaxEvents={isMobile ? false : 3}
            headerToolbar={
              isMobile
                ? {
                    left: "prev,next",
                    center: "title",
                    right: "listWeek",
                  }
                : {
                    left: "prev,next today",
                    center: "title",
                    right: "dayGridMonth",
                  }
            }
            buttonText={{
              today: "Hoje",
              month: "Mês",
              week: "Semana",
              list: "Lista",
            }}
            datesSet={datesSet}
            events={events}
            eventClick={handleEventClick}
          />
        </div>
      </div>

      <hr className="dashboard-divider" />

      <Users />

      {/* Os portais evitam que o rodapé intercepte cliques nas janelas. */}
      {isFormModalOpen && createPortal(
        <div
          style={modalOverlayStyle}
          onClick={() => !loading && setIsFormModalOpen(false)}
        >
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                ...modalHeaderStyle,
                backgroundColor: editEventId ? "#f59e0b" : "#6c63ff",
              }}
            >
              <h2 style={{ margin: 0, color: "#fff" }}>
                {editEventId ? "Editar Agendamento" : "Novo Agendamento"}
              </h2>
            </div>

            <div
              style={{
                maxHeight: "75vh",
                overflowY: "auto",
                ...modalBodyStyle,
              }}
            >
              <form onSubmit={handleSaveEvent}>
                {editEventId && selectedEvent?.rrule && (
                  <p>Esta alteração se aplica à série inteira.</p>
                )}
                <div style={{ marginBottom: "10px" }}>
                  <label>Título:</label>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div style={{ marginBottom: "10px" }}>
                  <label>Status:</label>
                  <select
                    disabled={notesUnavailable}
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="Não iniciado">Não iniciado</option>
                    <option value="Em andamento">Em andamento</option>
                    <option value="Feito">Feito</option>
                    {status === "Pendente" && <option value="Pendente">Pendente</option>}
                    <option value="Agendado">Agendado</option>
                  </select>
                </div>

                {editEventId && selectedEvent?.start?.length === 10 ? (
                  <p>Dia inteiro em {selectedEvent.date}</p>
                ) : (
                  <div className="event-form-grid">
                    <div>
                      <label>Início:</label>
                      <input
                        type="datetime-local"
                        required={datesChanged}
                        value={start}
                        onChange={(e) => setStart(e.target.value)}
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label>Fim:</label>
                      <input
                        type="datetime-local"
                        required={datesChanged}
                        value={end}
                        onChange={(e) => setEnd(e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  </div>
                )}

                <div className="event-form-card">
                  <label className="event-checkbox-row">
                    <input
                      type="checkbox"
                      checked={reminderEnabled}
                      onChange={(e) => {
                        setReminderChanged(true);
                        setReminderEnabled(e.target.checked);
                      }}
                    />
                    Ativar lembrete no Zoho Calendar
                  </label>

                  {reminderEnabled && (
                    <div className="event-form-grid event-form-grid-spaced">
                      <div>
                        <label>Tipo de notificação:</label>
                        <select
                          value={reminderAction}
                          onChange={(e) => {
                            setReminderChanged(true);
                            setReminderAction(e.target.value as ReminderAction);
                          }}
                          style={inputStyle}
                        >
                          <option value="notification">Notificação</option>
                          <option value="email">E-mail</option>
                          <option value="popup">Pop-up</option>
                        </select>
                      </div>

                      <div>
                        <label>Quando avisar:</label>
                        <select
                          value={reminderMinutes}
                          onChange={(e) => {
                            setReminderChanged(true);
                            setReminderMinutes(Number(e.target.value));
                          }}
                          style={inputStyle}
                        >
                          <option value={5}>5 minutos antes</option>
                          <option value={10}>10 minutos antes</option>
                          <option value={30}>30 minutos antes</option>
                          <option value={60}>1 hora antes</option>
                          <option value={1440}>1 dia antes</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <label className="event-checkbox-row">
                    <input
                      type="checkbox"
                      checked={notifyPersonal}
                      onChange={(e) => {
                        setAttendeeChanged(true);
                        setNotifyPersonal(e.target.checked);
                      }}
                    />
                    Notificar minha conta pessoal como participante
                  </label>

                  {notifyPersonal && (
                    <div style={{ marginTop: "12px" }}>
                      <label>E-mail pessoal para notificar:</label>
                      <input
                        type="email"
                        placeholder="Opcional. Se vazio, usa o e-mail do Render."
                        value={attendeeEmail}
                        onChange={(e) => {
                          setAttendeeChanged(true);
                          setAttendeeEmail(e.target.value);
                        }}
                        style={inputStyle}
                      />
                    </div>
                  )}
                </div>

                {!editEventId && (
                  <div className="event-form-card">
                    <label className="event-checkbox-row">
                      <input
                        type="checkbox"
                        checked={isRecurring}
                        onChange={(e) => setIsRecurring(e.target.checked)}
                      />
                      Repetir semanalmente?
                    </label>

                    {isRecurring && (
                      <div style={{ marginTop: "15px" }}>
                        <label style={{ fontSize: "0.9rem", color: "#ccc" }}>
                          Quais dias da semana?
                        </label>

                        <div className="days-selector">
                          {daysOptions.map((day) => (
                            <button
                              key={day.value}
                              type="button"
                              onClick={() => {
                                setDaysOfWeek((prev) =>
                                  prev.includes(day.value)
                                    ? prev.filter((d) => d !== day.value)
                                    : [...prev, day.value],
                                );
                              }}
                              className={
                                daysOfWeek.includes(day.value)
                                  ? "day-button day-button-active"
                                  : "day-button"
                              }
                            >
                              {day.label}
                            </button>
                          ))}
                        </div>

                        <div style={{ marginTop: "15px" }}>
                          <label style={{ fontSize: "0.9rem", color: "#ccc" }}>
                            Repetir até o dia:
                          </label>

                          <input
                            type="date"
                            value={repeatUntil}
                            onChange={(e) => setRepeatUntil(e.target.value)}
                            style={inputStyle}
                            required={isRecurring}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div style={{ marginBottom: "20px" }}>
                  <label htmlFor="event-notes">Descrição:</label>
                  {notesNotice}
                  {notesUnavailable && (
                    <p>Você pode salvar os demais campos sem alterar a descrição e o status.</p>
                  )}
                  <textarea
                    id="event-notes"
                    disabled={notesUnavailable}
                    rows={4}
                    maxLength={10000 - status.length - 12}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div className="modal-actions-row">
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      ...closeButtonStyle,
                      backgroundColor: "#22c55e",
                      margin: 0,
                      flex: 1,
                    }}
                  >
                    {loading ? "Salvando..." : "Salvar no Zoho"}
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => setIsFormModalOpen(false)}
                    style={{
                      ...closeButtonStyle,
                      backgroundColor: "#3a3a48",
                      margin: 0,
                      flex: 1,
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {isViewModalOpen && selectedEvent && createPortal(
        <div
          style={modalOverlayStyle}
          onClick={() => !loading && setIsViewModalOpen(false)}
        >
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                ...modalHeaderStyle,
                backgroundColor: selectedEvent.backgroundColor,
              }}
            >
              <h2 style={{ margin: 0, fontSize: "1.5rem", color: "#fff" }}>
                {selectedEvent.title}
              </h2>
            </div>

            <div style={modalBodyStyle}>
              <div
                style={{
                  display: "inline-block",
                  padding: "4px 10px",
                  backgroundColor: selectedEvent.backgroundColor,
                  color: "#fff",
                  borderRadius: "12px",
                  fontSize: "0.8rem",
                  fontWeight: "bold",
                  marginBottom: "15px",
                }}
              >
                Status: {selectedEvent.status}
              </div>

              <p style={{ margin: "5px 0" }}>
                <strong>📅 Data:</strong> {selectedEvent.date}
              </p>

              <p style={{ margin: "5px 0" }}>
                <strong>⏰ Horário:</strong> {selectedEvent.time}
              </p>

              <div
                style={{
                  marginTop: "15px",
                  padding: "10px",
                  backgroundColor: "#2a2a36",
                  borderRadius: "8px",
                  marginBottom: "20px",
                }}
              >
                <p style={{ margin: "0 0 10px", fontSize: "0.9rem", color: "#ccc" }}>
                  <strong>📝 Descrição:</strong>
                </p>
                {notesNotice ?? (
                  <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                    {selectedEvent.description || "Sem descrição adicional"}
                  </span>
                )}
              </div>

              <div className="modal-actions-row">
                <button
                  style={{
                    ...closeButtonStyle,
                    backgroundColor: "#f59e0b",
                    margin: 0,
                    flex: 1,
                  }}
                  disabled={loading}
                  onClick={openEditModal}
                >
                  ✏️ Editar
                </button>

                <button
                  style={{
                    ...closeButtonStyle,
                    backgroundColor: "#ef4444",
                    margin: 0,
                    flex: 1,
                  }}
                  disabled={loading}
                  onClick={handleDeleteEvent}
                >
                  {loading ? "Deletando…" : "🗑️ Deletar"}
                </button>
              </div>

              <button
                disabled={loading}
                style={closeButtonStyle}
                onClick={() => setIsViewModalOpen(false)}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}

const modalOverlayStyle: CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  backgroundColor: "rgba(0, 0, 0, 0.7)",
  backdropFilter: "blur(4px)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 3000,
  padding: "12px",
};

const modalContentStyle: CSSProperties = {
  backgroundColor: "#1e1e24",
  width: "95%",
  maxWidth: "620px",
  maxHeight: "90dvh",
  overflowY: "auto",
  borderRadius: "12px",
  overflowX: "hidden",
  boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
  border: "1px solid #333",
  color: "#fff",
};

const modalHeaderStyle: CSSProperties = {
  padding: "15px 20px",
  textAlign: "center",
};

const modalBodyStyle: CSSProperties = {
  padding: "20px",
  fontSize: "1rem",
  lineHeight: "1.5",
};

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "10px",
  marginTop: "5px",
  background: "#2a2a36",
  color: "#fff",
  border: "1px solid #444",
  borderRadius: "8px",
};

const closeButtonStyle: CSSProperties = {
  display: "block",
  width: "100%",
  padding: "12px",
  marginTop: "15px",
  backgroundColor: "#6c63ff",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "bold",
};
