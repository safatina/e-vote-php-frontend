export function formatPrice(price: number) {
  return price.toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });
}

export function formatShortDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateRange(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  const month = e.toLocaleDateString("id-ID", { month: "short" });

  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
    return `${s.getDate()} – ${e.getDate()} ${month} ${e.getFullYear()}`;
  }

  return `${formatShortDate(start)} – ${formatShortDate(end)}`;
}

export function timeLeft(end: string, now: number) {
  const diff = new Date(end).getTime() - now;
  if (diff <= 0) return "Berakhir";

  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} Hari ${hours % 24} Jam`;

  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  return `${hours} Jam ${minutes} Menit`;
}

export type EventState = "open" | "soon" | "ended";

export function eventState(
  event: { isActive: boolean; startDate: string; endDate: string },
  now: number
): EventState {
  if (!event.isActive) return "ended";
  if (now < new Date(event.startDate).getTime()) return "soon";
  if (now > new Date(event.endDate).getTime()) return "ended";
  return "open";
}
