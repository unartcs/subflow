import { plans, type initial } from "../model";
export type State = ReturnType<typeof initial>;
export const money = (n: number) => n.toLocaleString("da-DK") + " kr.";
export const date = (n: number) =>
  new Date(n).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export function shift(time: number, months: number) {
  const d = new Date(time),
    day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  d.setUTCDate(
    Math.min(
      day,
      new Date(
        Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
      ).getUTCDate(),
    ),
  );
  return d.getTime();
}
export function history(s: State) {
  const now = new Date();
  const start = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth() - (now.getUTCDate() < 8 ? 1 : 0),
    8,
    12,
  );
  const sample = Array.from({ length: 12 }, (_, i) => ({
    amount: i < 6 ? plans[1].price : plans[0].price,
    time: shift(start, -i),
    text: (i < 6 ? "Studio" : "Solo") + " · Monthly",
  }));
  return [...s.log.filter((e) => e.amount > 0), ...sample].map((e) => ({
    ...e,
    id: "SF-" + e.time.toString(36).toUpperCase(),
  }));
}
export type Invoice = ReturnType<typeof history>[number];
export function exportCSV(rows: Invoice[]) {
  const csv = [
    "Invoice,Date,Plan,Amount (DKK)",
    ...rows.map((r) =>
      [r.id, new Date(r.time).toISOString(), r.text, r.amount].join(","),
    ),
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "subflow-invoices.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
