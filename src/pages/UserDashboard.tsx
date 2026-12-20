import { useState } from "react";
import type { EventClickArg } from "@fullcalendar/core";
import { useZohoCalendar, type CalendarKey } from "../services/useZohoCalendar";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import rrulePlugin from "@fullcalendar/rrule";

export default function UserDashboard() {
  const [selectedCalendar, setSelectedCalendar] = useState<CalendarKey>("tnk_store");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const { events, datesSet, reload, error } = useZohoCalendar(selectedCalendar);
  const [selectedEvent, setSelectedEvent] = useState<{
    title: string;
    date: string;
    time: string;
    description?: string;
    status: string;
    color: string;
  } | null>(null);

  const handleEventClick = ({ event }: EventClickArg) => {
    const startDate = event.start;
    if (!startDate) return;

    const dateFormatted = startDate.toLocaleDateString("pt-BR");

    const timeFormatted = event.allDay
      ? "Dia todo"
      : startDate.toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        });

    setSelectedEvent({
      title: event.title,
      date: dateFormatted,
      time: timeFormatted,
      description: event.extendedProps.description,
      status: event.extendedProps.status || "Agendado",
      color: event.backgroundColor,
    });

    setIsModalOpen(true);
  };

  return (
    <div className="dashboard-container" style={{ position: "relative" }}>
      <h1 className="dashboard-title">Planejamento de Entregas</h1>

      <div style={{ marginBottom: "20px" }}>
        <label style={{ color: "#ccc", marginRight: "10px" }}>Calendário:</label>

        <select
          value={selectedCalendar}
          onChange={(e) => setSelectedCalendar(e.target.value as CalendarKey)}
          style={{
            padding: "10px",
            background: "#2a2a36",
            color: "#fff",
            border: "1px solid #444",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          <option value="tnk_store">TNK STORE</option>
          <option value="personal">Sowe Studio</option>
        </select>
      </div>

      <div className="calendar-wrapper">
        <div
          style={{
            display: "flex",
            gap: "15px",
            marginBottom: "15px",
            fontSize: "0.9rem",
            color: "#ccc",
            flexWrap: "wrap",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "#64748b",
              }}
            />
            Não iniciado
          </span>

          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "#f59e0b",
              }}
            />
            Em andamento
          </span>

          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "#22c55e",
              }}
            />
            Feito
          </span>

          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "#6c63ff",
              }}
            />
            Agendado
          </span>
        </div>

        {error && (
          <p role="alert">
            {error} <button onClick={reload}>Tentar novamente</button>
          </p>
        )}
        <FullCalendar
          plugins={[dayGridPlugin, rrulePlugin]}
          initialView="dayGridMonth"
          height="auto"
          dayMaxEvents={3}
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth",
          }}
          datesSet={datesSet}
          events={events}
          eventClick={handleEventClick}
        />
      </div>

      {isModalOpen && selectedEvent && (
        <div style={modalOverlayStyle} onClick={() => setIsModalOpen(false)}>
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                ...modalHeaderStyle,
                backgroundColor: selectedEvent.color,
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
                  backgroundColor: selectedEvent.color,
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
                <p style={{ margin: 0, fontSize: "0.9rem", color: "#ccc" }}>
                  <strong>📝 Descrição:</strong>
                  <br />
                  <br />
                  <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                    {selectedEvent.description ?? "Descrição restrita ao administrador."}
                    {selectedEvent.description === "" && "Sem descrição adicional"}
                  </span>
                </p>
              </div>

              <button style={closeButtonStyle} onClick={() => setIsModalOpen(false)}>
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const modalOverlayStyle: React.CSSProperties = {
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
  zIndex: 1000,
};

const modalContentStyle: React.CSSProperties = {
  backgroundColor: "#1e1e24",
  width: "90%",
  maxWidth: "400px",
  borderRadius: "12px",
  overflow: "auto",
  maxHeight: "90dvh",
  boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
  border: "1px solid #333",
  color: "#fff",
};

const modalHeaderStyle: React.CSSProperties = {
  padding: "15px 20px",
  textAlign: "center",
};

const modalBodyStyle: React.CSSProperties = {
  padding: "20px",
  fontSize: "1rem",
  lineHeight: "1.5",
};

const closeButtonStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: "10px",
  backgroundColor: "#3a3a48",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "bold",
  transition: "background 0.2s",
};
