export const plans = [
  { name: "Solo", price: 79, seats: 1 },
  { name: "Studio", price: 199, seats: 5 },
  { name: "Agency", price: 449, seats: 15 },
];
export function initial() {
  return {
    plan: 1,
    annual: false,
    ending: false,
    variant: 0,
    log: [] as { text: string; time: number; amount: number }[],
  };
}
export function change(s: ReturnType<typeof initial>, a: any) {
  if (a?.type === "reset") return initial();
  if (a?.type === "variant") return { ...s, variant: 1 - s.variant };
  function record(text: string, amount = 0) {
    return [{ text, time: Date.now(), amount }, ...s.log].slice(0, 40);
  }
  if (a?.type === "cancel")
    return {
      ...s,
      ending: !s.ending,
      log: record(s.ending ? "Renewal restored" : "Cancellation scheduled"),
    };
  if (
    a?.type === "buy" &&
    Number.isInteger(a.plan) &&
    plans[a.plan] &&
    typeof a.annual === "boolean" &&
    (a.plan !== s.plan || s.annual !== a.annual)
  ) {
    const p = plans[a.plan];
    return {
      ...s,
      plan: Number(a.plan),
      annual: Boolean(a.annual),
      ending: false,
      log: record(
        p.name + (a.annual ? " · Annual" : " · Monthly"),
        p.price * (a.annual ? 10 : 1),
      ),
    };
  }
  return null;
}
