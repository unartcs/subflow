import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import {
  Layers,
  LayoutDashboard,
  Package,
  Tags,
  ReceiptText,
  ChartNoAxesColumn,
  ChevronRight,
  ArrowUpRight,
  Download,
  RotateCcw,
  CalendarDays,
  Users,
  Check,
  Menu,
  X,
  Building2,
  FileText,
  Activity,
  Microchip,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import { useWorkspace } from "./api";
import { plans } from "../model";
import {
  history,
  shift,
  date,
  money,
  exportCSV,
  type Invoice,
} from "./history";
import { Usage } from "./Usage";
const pages = [
  "Overview",
  "Subscription",
  "Pricing & plans",
  "Invoices",
  "Activity",
  "Insights",
];
const icons = [
  LayoutDashboard,
  Package,
  Tags,
  ReceiptText,
  Activity,
  ChartNoAxesColumn,
];
const route = () =>
  Math.max(
    0,
    pages.findIndex((p) => encodeURIComponent(p) === location.hash.slice(1)),
  );
function App() {
  const { data: s, send, error, busy } = useWorkspace();
  const [page, setPage] = useState(route);
  const [open, menu] = useState(false),
    [modal, show] = useState(""),
    [invoice, inspect] = useState<Invoice>();
  const [year, toggle] = useState(false),
    [pick, select] = useState(0),
    [decline, simulate] = useState(false),
    [failed, reject] = useState(false),
    [query, search] = useState("");
  useEffect(() => {
    const update = () => {
      setPage(route());
      show("");
      menu(false);
      search("");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    if (s) toggle(s.annual);
  }, [s?.annual]);
  if (!s)
    return (
      <main>
        {error ? (
          <button onClick={() => send()}>Retry connection</button>
        ) : (
          "Loading workspace…"
        )}
      </main>
    );
  const plan = plans[s.plan],
    price = plan.price * (s.annual ? 10 : 1),
    term = s.annual ? "Annual" : "Monthly";
  const bills = history(s),
    renew = date(shift(bills[0].time, s.annual ? 12 : 1)),
    chosen = plans[pick];
  const rows =
    page === 0
      ? bills.slice(0, 4)
      : bills.filter((r) =>
          (r.id + " " + r.text + " " + date(r.time))
            .toLowerCase()
            .includes(query.toLowerCase()),
        );
  function go(i: number) {
    location.hash = encodeURIComponent(pages[i]);
    menu(false);
  }
  async function apply(action: object) {
    if (await send(action)) {
      show("");
      go(action && "type" in action && action.type === "reset" ? 0 : 1);
    }
  }
  const invoices = (
    <section className="invoices">
      <div className="row">
        <h2>{page === 0 ? "Recent invoices" : "Billing history"}</h2>
        {page === 0 ? (
          <button className="link" onClick={() => go(3)}>
            View all <ChevronRight />
          </button>
        ) : (
          <button disabled={!rows.length} onClick={() => exportCSV(rows)}>
            <Download /> Export CSV
          </button>
        )}
      </div>
      {page === 3 && (
        <input
          type="search"
          placeholder="Search by invoice, plan or date"
          aria-label="Search invoices"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      )}
      <div className="bill headings">
        <span>Invoice</span>
        <span>Billing date</span>
        <span>Plan</span>
        <span>Status</span>
        <span>Amount</span>
        <span />
      </div>
      {rows.map((r) => (
        <button
          key={r.id}
          className="bill"
          onClick={() => {
            inspect(r);
            show("Invoice");
          }}
        >
          <b>
            <FileText />
            {r.id}
          </b>
          <span>{date(r.time)}</span>
          <span>{r.text}</span>
          <span>
            <em>Paid</em>
          </span>
          <b>{money(r.amount)}</b>
          <ChevronRight />
        </button>
      ))}
      {!rows.length && <p>No matching invoices.</p>}
    </section>
  );
  const card = (
    <section className="payment">
      <h2>Payment method</h2>
      <div className="visa">
        <div className="row">
          <Microchip />
          <i>VISA</i>
        </div>
        <div>••••　••••　••••　4242</div>
        <div className="row">
          Fjord Design <span>09/30</span>
        </div>
      </div>
      <div className="row">
        Visa •••• 4242 <em>Default</em>
      </div>
    </section>
  );
  return (
    <>
      <aside className={open ? "open" : ""}>
        <div className="logo">
          <Layers />
          Subflow
          <button aria-label="Close navigation" onClick={() => menu(false)}>
            <X />
          </button>
        </div>
        <div className="org">
          <Building2 />
          <div>
            Fjord Design<small>Demo workspace</small>
          </div>
        </div>
        <nav>
          {pages.map((p, i) => {
            const Icon = icons[i];
            return (
              <a
                key={p}
                href={"#" + encodeURIComponent(p)}
                aria-current={page === i ? "page" : undefined}
                onClick={() => menu(false)}
              >
                <Icon />
                {p}
              </a>
            );
          })}
        </nav>
        <button
          className="reset"
          onClick={() => {
            menu(false);
            show("Reset demo");
          }}
        >
          <RotateCcw /> Reset demo
        </button>
      </aside>
      {open && (
        <button
          aria-label="Dismiss navigation"
          className="shade"
          onClick={() => menu(false)}
        />
      )}
      <div className="body">
        <header>
          <button aria-label="Menu" onClick={() => menu(true)}>
            <Menu />
          </button>
          Fjord Design <ChevronRight /> <b>{pages[page]}</b>
          <span className="avatar">FD</span>
        </header>
        <main>
          <div className="row title">
            <h1>{pages[page]}</h1>
            {page < 2 && (
              <button className="primary" onClick={() => go(2)}>
                Change plan <ArrowUpRight />
              </button>
            )}
          </div>
          {page === 0 && (
            <section className="intro">
              <div>
                <span className="intro-label">INTERACTIVE PRODUCT DEMO</span>
                <h2>Manage a subscription from start to finish.</h2>
                <p>Subflow is a fictional SaaS customer portal. You are viewing the sample account for Fjord Design, a small design studio. Explore how customers manage their plan, payments and renewal without contacting support.</p>
              </div>
              <div className="intro-steps">
                <button onClick={() => go(2)}><span>01</span><strong>Choose a plan</strong><small>Compare monthly and annual pricing</small></button>
                <button onClick={() => go(1)}><span>02</span><strong>Manage renewal</strong><small>Cancel or restore your subscription</small></button>
                <button onClick={() => go(3)}><span>03</span><strong>Review billing</strong><small>Explore sample invoices and export CSV</small></button>
              </div>
              <small>Demo only: no real payments, customer accounts or invoices. Changes are temporary.</small>
            </section>
          )}
          {error && <p role="alert">Couldn’t save. Please retry.</p>}
          {page === 0 && (
            <>
              <div className="stats">
                {(
                  [
                    ["Current plan", plan.name, term + " billing", Package],
                    [
                      s.ending ? "Access ends" : "Next payment",
                      s.ending ? "Cancelled" : money(price),
                      renew,
                      CalendarDays,
                    ],
                    [
                      "Editor seats",
                      Math.min(plan.seats, 3) + " / " + plan.seats,
                      "Seats in use",
                      Users,
                    ],
                  ] as const
                ).map(([label, value, hint, Icon]) => (
                  <button key={label} onClick={() => go(1)}>
                    <div className="row">
                      {label}
                      <Icon />
                    </div>
                    <strong>{value}</strong>
                    <small>{hint}</small>
                  </button>
                ))}
              </div>
              <div className="pair">
                <Usage />
                {card}
              </div>
              {invoices}
            </>
          )}
          {page === 1 && (
            <div className="pair">
              <section>
                <div className="row">
                  <h2>{plan.name} membership</h2>
                  <em>{s.ending ? "Ending" : "Active"}</em>
                </div>
                <h1>
                  {money(price)} <small>/ {s.annual ? "year" : "month"}</small>
                </h1>
                <p>
                  {plan.seats} editor {plan.seats === 1 ? "seat" : "seats"} ·
                  Unlimited projects
                </p>
                <p>
                  {s.ending ? "Access ends" : "Renews"} on {renew}
                </p>
                <button
                  disabled={busy}
                  onClick={() =>
                    s.ending
                      ? apply({ type: "cancel" })
                      : show("Cancel membership")
                  }
                >
                  {s.ending ? "Restore renewal" : "Cancel membership"}
                </button>
              </section>
              {card}
            </div>
          )}
          {page === 2 && (
            <>
              <div className="period">
                {["Monthly", "Annual"].map((t, i) => (
                  <button
                    key={t}
                    aria-pressed={year === !!i}
                    onClick={() => toggle(!!i)}
                  >
                    {t}
                  </button>
                ))}
                <small>Two months free annually</small>
              </div>
              <div className="stats">
                {plans.map((p, i) => {
                  const current = i === s.plan && year === s.annual;
                  return (
                    <section key={p.name}>
                      <h2>{p.name}</h2>
                      <strong>{money(p.price * (year ? 10 : 1))}</strong>
                      <small>per {year ? "year" : "month"}</small>
                      <p>
                        <Check /> {p.seats} editor{" "}
                        {p.seats === 1 ? "seat" : "seats"}
                      </p>
                      <p>
                        <Check /> Unlimited projects
                      </p>
                      <button
                        className="primary"
                        disabled={current}
                        onClick={() => {
                          select(i);
                          simulate(false);
                          reject(false);
                          show("Checkout");
                        }}
                      >
                        {current
                          ? "Current plan"
                          : s.variant
                            ? "Choose " + p.name
                            : "Continue"}
                      </button>
                    </section>
                  );
                })}
              </div>
            </>
          )}
          {page === 3 && invoices}
          {page === 4 && (
            <section>
              <h2>Workspace changes</h2>
              {s.log.length === 0 && (
                <p>No changes in this session. Try changing your plan.</p>
              )}
              {s.log.map((e) => (
                <div key={e.time} className="entry row">
                  {e.text}
                  <small>{new Date(e.time).toLocaleString()}</small>
                </div>
              ))}
            </section>
          )}
          {page === 5 && (
            <section>
              <h2>Signup funnel · Sample data</h2>
              <p>Compare the pricing button wording in two example cohorts.</p>
              {["Pricing viewed", "Checkout opened", "Subscribed"].map(
                (t, i) => {
                  const n = (s.variant ? [800, 432, 248] : [800, 400, 216])[i];
                  return (
                    <div className="entry" key={t}>
                      {t} · {n} ({n / 8}%)
                      <hr style={{ width: n / 8 + "%" }} />
                    </div>
                  );
                },
              )}
              <button disabled={busy} onClick={() => send({ type: "variant" })}>
                Variant {s.variant ? "B · Named buttons" : "A · Continue"} ·
                Switch
              </button>
            </section>
          )}
          <footer>
            Demo workspace · Simulated billing and usage · Changes last up to 24
            hours
          </footer>
        </main>
      </div>
      {modal && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => show("")}
        >
          <div className="row">
            <h2>{modal}</h2>
            <button aria-label="Close" onClick={() => show("")}>
              <X />
            </button>
          </div>
          {modal === "Invoice" && invoice ? (
            <>
              <p>
                {invoice.id} · {date(invoice.time)}
              </p>
              <p>Fjord Design · {invoice.text}</p>
              <strong>{money(invoice.amount)}</strong>
              <p>Paid with demo Visa •••• 4242</p>
              <button onClick={() => exportCSV([invoice])}>
                <Download /> Download CSV
              </button>
            </>
          ) : modal === "Checkout" ? (
            <>
              <p>
                {chosen.name} · {year ? "Annual" : "Monthly"} ·{" "}
                {money(chosen.price * (year ? 10 : 1))}
              </p>
              <p>
                Start a new term immediately with demo Visa ending in 4242. No
                real charge.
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
              <button
                disabled={busy}
                className="primary"
                onClick={() =>
                  decline
                    ? reject(true)
                    : apply({ type: "buy", annual: year, plan: pick })
                }
              >
                Confirm change
              </button>
            </>
          ) : (
            <>
              <p>
                {modal === "Reset demo"
                  ? "Remove this session’s changes and restore the sample workspace?"
                  : "Keep access until " +
                    renew +
                    " and turn off automatic renewal?"}
              </p>
              <button
                disabled={busy}
                className="primary"
                onClick={() =>
                  apply({ type: modal === "Reset demo" ? "reset" : "cancel" })
                }
              >
                {modal === "Reset demo"
                  ? "Reset workspace"
                  : "Turn off renewal"}
              </button>
            </>
          )}
          {error && <p role="alert">Couldn’t save. Please retry.</p>}
        </dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
