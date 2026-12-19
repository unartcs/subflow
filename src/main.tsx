import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Layers, ArrowUpRight, Check, ArrowLeft } from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import { useWorkspace } from "./api";
import { plans } from "../model";

function App() {
  const { data: s, send, error, busy } = useWorkspace();
  const [page, go] = useState("Membership");
  const [year, toggle] = useState(false);
  const [pick, select] = useState(0);
  const [decline, simulate] = useState(false);
  const [failed, reject] = useState(false);
  if (!s)
    return (
      <main>
        {error ? (
          <button onClick={() => send()}>Retry connection</button>
        ) : (
          "Opening membership…"
        )}
      </main>
    );
  const plan = plans[s.plan],
    price = plan.price * (s.annual ? 10 : 1);
  const chosen = plans[pick];
  const purchases = s.log.filter((e) => e.amount);
  function navigate(p: string) {
    go(p);
    reject(false);
    simulate(false);
    toggle(s!.annual);
  }
  async function apply(action: object) {
    if (await send(action)) go("Membership");
  }
  return (
    <>
      <header>
        <b>
          <Layers /> Subflow
        </b>
        <nav>
          {["Membership", "Activity", "Insights"].map((p) => (
            <button
              key={p}
              aria-pressed={page === p}
              onClick={() => navigate(p)}
            >
              {p}
            </button>
          ))}
        </nav>
        <small>Demo workspace</small>
      </header>
      <main>
        {error && <p role="alert">Couldn’t save. Please retry.</p>}
        <small>Fjord Design / Workspace settings</small>
        <h1>{page}</h1>
        {page === "Membership" ? (
          <>
            <article>
              <div>
                <small>
                  {s.ending ? "Ends after this term" : "Current plan"}
                </small>
                <h2>{plan.name}</h2>
                <p>
                  {plan.seats} {plan.seats === 1 ? "editor" : "editors"} ·
                  Unlimited projects
                </p>
              </div>
              <div>
                <strong>{price} kr.</strong>
                <p>per {s.annual ? "year" : "month"}</p>
                <button className="primary" onClick={() => navigate("Plans")}>
                  Change plan <ArrowUpRight size={17} />
                </button>
              </div>
            </article>
            <section>
              <div>
                <b>Automatic renewal</b>
                <p>
                  {s.ending
                    ? "Access continues through this billing period."
                    : "Renews " +
                      (s.annual ? "annually" : "monthly") +
                      " at " +
                      price +
                      " kr."}
                </p>
              </div>
              <button
                disabled={busy}
                onClick={() =>
                  s.ending ? apply({ type: "cancel" }) : go("Cancel membership")
                }
              >
                {s.ending ? "Restore renewal" : "Cancel membership"}
              </button>
            </section>
            <section>
              <div>
                <b>Payment method</b>
                <p>Demo Visa ending in 4242</p>
              </div>
              <button onClick={() => go("Activity")}>Billing history</button>
            </section>
          </>
        ) : page === "Plans" ? (
          <>
            <button className="primary" onClick={() => toggle(!year)}>
              {year
                ? "Annual · Switch to monthly"
                : "Monthly · Switch to annual"}
            </button>{" "}
            <p>Annual billing includes two months free.</p>
            <div className="grid">
              {plans.map((p, i) => (
                <aside key={p.name}>
                  <b>{p.name}</b>
                  <h3>{p.price * (year ? 10 : 1)} kr.</h3>
                  <p>{p.seats} editor seats</p>
                  <button
                    disabled={i === s.plan && year === s.annual}
                    onClick={() => {
                      select(i);
                      go("Checkout");
                    }}
                  >
                    {i === s.plan && year === s.annual
                      ? "Current plan"
                      : s.variant
                        ? "Choose " + p.name
                        : "Continue"}
                  </button>
                </aside>
              ))}
            </div>
          </>
        ) : page === "Checkout" ? (
          <>
            <section>
              <b>
                {chosen.name} · {year ? "Annual" : "Monthly"}
              </b>
              <strong>{chosen.price * (year ? 10 : 1)} kr.</strong>
            </section>
            <p>
              This starts a new simulated term immediately. No money changes
              hands.
            </p>
            <label>
              <input
                type="checkbox"
                checked={decline}
                onChange={() => simulate(!decline)}
              />{" "}
              Simulate a declined card
            </label>
            {failed && (
              <p role="alert">Card declined. Clear the checkbox to retry.</p>
            )}
            <section>
              <button onClick={() => navigate("Plans")}>
                <ArrowLeft size={16} /> Plans
              </button>
              <button
                className="primary"
                disabled={busy}
                onClick={() =>
                  decline
                    ? reject(true)
                    : apply({ type: "buy", annual: year, plan: pick })
                }
              >
                <Check size={18} /> Confirm change
              </button>
            </section>
          </>
        ) : page === "Cancel membership" ? (
          <>
            <p>
              Your workspace stays available until the current term ends. You
              can restore renewal at any time in this demo.
            </p>
            <section>
              <button onClick={() => go("Membership")}>Keep plan</button>
              <button disabled={busy} onClick={() => apply({ type: "cancel" })}>
                Turn off renewal
              </button>
            </section>
          </>
        ) : page === "Activity" ? (
          <>
            {!s.log.length && (
              <p>No changes yet. Change your plan to see a receipt here.</p>
            )}
            {s.log.map((e) => (
              <section key={e.time}>
                <div>
                  {e.text}
                  <p>{new Date(e.time).toLocaleString()}</p>
                </div>
                {e.amount ? e.amount + " kr." : "—"}
              </section>
            ))}
          </>
        ) : (
          <>
            <p>Sample signup funnel · Last 30 days</p>
            {["Pricing viewed", "Checkout opened", "Subscribed"].map((t, i) => {
              const count = (s.variant ? [800, 432, 248] : [800, 400, 216])[i];
              return (
                <div key={t}>
                  {t} · {count} ({count / 8}%)
                  <hr style={{ width: count / 8 + "%" }} />
                </div>
              );
            })}
            <button disabled={busy} onClick={() => send({ type: "variant" })}>
              Variant {s.variant ? "B · Named buttons" : "A · Continue"} ·
              Switch
            </button>
            <section>
              Demo checkouts in recent activity<b>{purchases.length}</b>
            </section>
          </>
        )}
        <footer>
          Simulated billing · Private 24-hour demo{" "}
          <button disabled={busy} onClick={() => apply({ type: "reset" })}>
            Reset demo
          </button>
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
