// Aceitar links salvos pelo painel e nunca usar diretamente a URL como iframe.
export function youtubeIdFromUrl(value: string): string | undefined {
  let link: URL;
  try {
    link = new URL(value);
  } catch {
    return;
  }
  if (link.protocol !== "https:" || link.username || link.password) return;
  const host = link.hostname.toLowerCase().replace(/^www\./, "");
  const [, type, key] = link.pathname.split("/");
  let id: string | null | undefined;
  if (host === "youtu.be") id = type;
  else if (
    [
      "youtube.com",
      "m.youtube.com",
      "music.youtube.com",
      "youtube-nocookie.com",
    ].includes(host)
  ) {
    if (type === "watch") id = link.searchParams.get("v");
    else if (["embed", "shorts", "live"].includes(type)) id = key;
  }
  return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : undefined;
}

export function youtubePlayerUrl(id: string, origin: string) {
  const url = new URL(
    "https://www.youtube.com/embed/" + encodeURIComponent(id),
  );
  url.search = new URLSearchParams({
    autoplay: "1",
    playsinline: "1",
    rel: "0",
    origin,
  }).toString();
  return url.toString();
}
