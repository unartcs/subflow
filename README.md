# Subflow

A self-service billing demo for a fictional design studio. Start with Overview for a summary of the subscription, activity and invoices. Open **Change plan**, switch to annual billing and pick a tier. Try declining the payment before confirming it, then check Invoices and Activity. Schedule cancellation and restore renewal to see how the account changes.

The Worker calculates the full term price from the plan catalogue. Changes start a new simulated term without proration. The most recent 40 events are retained. Insights compares two illustrative signup funnels and switches the plan button wording. Usage, seats, card details, the initial twelve invoices and funnel figures are fixtures. The invoice list combines recent simulated checkouts with that sample history and supports filtered CSV exports. There is no live experiment, payment processor, scheduled billing or account registration.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm test` and `npm run dev`. Open the URL printed by Wrangler. Rerun after client changes to rebuild the React app.

## Deployment

Run `npm run deploy` with Wrangler authenticated. Alternatively import this repository into Cloudflare Workers Builds with the Worker name matching the repository name, build command `npm run build` and deploy command `npx wrangler deploy`. The configuration includes the SQLite Durable Object migration and static asset binding. No database ID or payment keys are required.

## Demo boundaries

An anonymous HttpOnly cookie selects an isolated workspace. A storage alarm clears its records after roughly 24 hours. Use only fictitious information. This demo has no user identity verification or production abuse controls. Cloudflare usage quotas apply.
