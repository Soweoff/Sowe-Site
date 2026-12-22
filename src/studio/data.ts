import { youtubeIdFromUrl } from "../services/portfolioVideo";
import { createContext, useContext, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { api } from "../services/api";
import { projects, projectImage } from "../data/projects";

export type Translate = (pt: string, en: string) => string;
export const Language = createContext<Translate>((pt) => pt);
export const useText = () => useContext(Language);

export function problem(error: unknown) {
  if (!isAxiosError(error))
    return error instanceof Error ? error.message : "Erro inesperado.";
  const status = error.response?.status;
  if (status === 403)
    return "Acesso restrito. Confira as permissões com o administrador.";
  const m = error.response?.data?.message;
  if (status === 400 || status === 409)
    return typeof m === "string"
      ? m
      : typeof m?.message === "string"
        ? m.message
        : "Confira os dados, datas e links HTTPS.";
  if (!error.response)
    return "A API não respondeu. Confira sua conexão e tente novamente.";
  if (status === 429)
    return "Muitas solicitações. Aguarde um momento e tente novamente.";
  if (status && status >= 500)
    return "Falha no servidor (" + status + "). Tente novamente em instantes.";
  return "Não foi possível concluir a solicitação. Tente novamente.";
}
export function useData<T>(url: string) {
  const [tick, refresh] = useState(0);
  const [result, set] = useState<{ url: string; data?: T; error?: string }>();
  useEffect(() => {
    const ac = new AbortController();
    api
      .get<T>(url, { signal: ac.signal })
      .then(({ data }) => {
        if (!ac.signal.aborted) set({ url, data });
      })
      .catch((e) => {
        if (!ac.signal.aborted) set({ url, error: problem(e) });
      });
    return () => ac.abort();
  }, [tick, url]);
  return {
    data: result?.url === url ? result.data : undefined,
    error: result?.url === url ? result.error : undefined,
    reload: () => refresh((x) => x + 1),
  };
}
export function useAction(reload: () => void) {
  const [notice, set] = useState(""),
    [busy, lock] = useState(false);
  async function run(action: () => Promise<unknown>, success: string) {
    if (busy) return;
    lock(true);
    set("");
    try {
      await action();
      set(success);
      reload();
    } catch (e) {
      set(problem(e));
    } finally {
      lock(false);
    }
  }
  return { run, busy, notice };
}
export type Account = {
  id: number;
  name: string;
  email: string;
  role?: string;
  studioGrant?: { scopes: string[] } | null;
};
export type Entry = {
  id: number;
  kind: string;
  title: string;
  description: string;
  url: string;
  cover: string;
};
export type Work = Omit<Entry, "id"> & { key: string; youtubeId?: string };
export const kinds: Record<string, string> = {
  video: "Vídeos e VFX",
  site: "Websites",
  imovel: "Imóveis",
  preset: "Presets",
  lut: "LUTs",
  plugin: "Plugins",
  course: "Cursos",
};
export const isWork = (kind: string) =>
  ["video", "site", "imovel"].includes(kind);
export function useCatalog() {
  const result = useData<{ entries: Entry[]; featured: string[] }>(
    "/studio/catalog",
  );
  const t = useText();
  const entries = result.data?.entries ?? [];
  const works: Work[] = [
    ...entries
      .filter((p) => isWork(p.kind))
      .map((p) => ({
        ...p,
        key: "entry-" + p.id,
        youtubeId: p.kind === "site" ? undefined : youtubeIdFromUrl(p.url),
      })),
    ...projects.map((p) => ({
      key: p.id,
      kind: p.category,
      title: p.title,
      cover: projectImage(p),
      description: t(p.description, p.tags?.join(" · ") || p.title),
      url: p.link ?? "https://www.youtube.com/watch?v=" + p.youtubeId,
      youtubeId: p.youtubeId,
    })),
  ];
  const byKey = (key: string) => works.find((p) => p.key === key);
  const featured = (result.data?.featured ?? [])
    .map(byKey)
    .filter((p): p is Work => !!p);
  const defaults = [projects[1], projects[4], projects[2]]
    .map((p) => byKey(p.id))
    .filter((p): p is Work => !!p);
  return {
    ...result,
    works,
    entries,
    highlights: featured.length ? featured : defaults,
  };
}
export function money(amount: number, currency: string) {
  return (amount / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency,
  });
}
export function today(date = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
  }).format(date);
}
export const br = (d: string) => d.slice(0, 10).split("-").reverse().join("/");
export const clock = (s: string) =>
  new Date(s.slice(0, 16) + ":00-03:00").toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
export function fields(form: HTMLFormElement) {
  return Object.fromEntries(new FormData(form)) as Record<string, string>;
}
