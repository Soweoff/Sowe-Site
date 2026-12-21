import { useCallback, useEffect, useState } from "react";
import type { DatesSetArg } from "@fullcalendar/core";
import { isAxiosError } from "axios";
import { api } from "./api";
import { getApiErrorMessage } from "./errors";

export type CalendarKey = "tnk_store" | "personal";
export type ReminderAction = "notification" | "email" | "popup";

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  rrule?: string;
  duration?: string;
  backgroundColor: string;
  description?: string;
  descriptionLoaded?: boolean;
  status: string;
  calendar: CalendarKey;
  etag?: string;
  reminders?: { action: ReminderAction; minutes: number | string }[];
  attendees?: { email: string; role?: string }[];
}

export function calendarError(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string") return message;
    if (Array.isArray(message?.message)) return message.message.join(" ");
    if (error.response?.status === 409) return "Evento alterado. Atualize o calendário.";
  }
  return getApiErrorMessage(error, fallback);
}

export function useZohoCalendar(calendar: CalendarKey) {
  const [range, setRange] = useState("");
  const [revision, setRevision] = useState(0);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [error, setError] = useState("");
  const reload = () => setRevision((current) => current + 1);
  const datesSet = useCallback(({ startStr, endStr }: DatesSetArg) => {
    // Dias locais do FullCalendar, sem deslocar a data pelo fuso do navegador.
    setRange(startStr.slice(0, 10) + "/" + endStr.slice(0, 10));
  }, []);

  useEffect(() => {
    if (!range) return;
    const [from, to] = range.split("/");
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      setError("");
      try {
        const { data } = await api.get<CalendarEvent[]>("/zoho/events", {
          params: { calendar, from, to },
          signal,
        });
        if (!signal.aborted) setEvents(data);
      } catch (err) {
        if (signal.aborted) return;
        setEvents([]);
        setError(calendarError(err, "Não foi possível carregar o calendário."));
      }
    }
    void load();
    return () => controller.abort();
  }, [calendar, range, revision]);

  return {
    events: events.filter((event) => event.calendar === calendar),
    error,
    datesSet,
    reload,
  };
}
