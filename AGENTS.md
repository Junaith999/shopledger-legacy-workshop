# Repository Guidelines

## Project Structure & Module Organization

This is a small Node.js/Express POS, inventory, GST invoicing, and Khata ledger application. `server.js` mounts the API and serves the browser UI. Put HTTP handlers in `routes/`, reusable business logic in `lib/`, and static assets in `public/` (`index.html`, `js/`, `css/`). `config.js` holds shop, tax, coupon, and inventory settings. `data/db.json` is the application’s persisted data; `docs/architecture.svg` diagrams the current modules. No test directory or automated test suite is present.

## Build, Test, and Development Commands

- `npm start` runs the Express server at `http://localhost:3000` (or `PORT` if set).
- `npm test` currently exits with “Error: no test specified”; do not treat it as a passing test suite.

There is no build, lint, or formatting script configured. For a manual smoke check, start the app and inspect the POS, order placement/cancellation, Khata settlement, and printable invoice flows in a browser. Use a disposable copy of `data/db.json` when exercising write operations.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require`, `module.exports`) and two-space indentation. Use camelCase for functions and variables, descriptive lowercase filenames such as `inventory.js`, and Express route paths in lowercase (`/orders`, `/customers`). Keep route handlers focused on request/response work; place reusable calculations and state changes in `lib/`. Preserve the established product and order field names (`id`, `stock`, `reserved`, `qty`) across modules. No formatter or linter is configured, so match nearby code and keep changes small.

## Testing Guidelines

There is no test framework, coverage target, or test naming convention in this repository. For logic changes, manually verify related API and UI behavior; prioritize stock checks and cancellation, GST totals/invoice reconciliation, and Khata balance updates. Add automated tests when introducing a test framework, and document how to run them.

## Commit & Pull Request Guidelines

Recent commits use short, lowercase, descriptive summaries (for example, `support hsn gst slabs and coupon maxDiscount caps`). Follow that style and describe the behavior changed. Pull requests should explain the user-visible change, list manual checks performed, link related issues when available, and include screenshots for UI changes.

## Security & Data Handling

Do not commit real customer or shop secrets. Review `config.js` before deployment because it contains operational settings and an admin key. Treat `data/db.json` as mutable business data: back it up before manual edits and avoid including real data in patches or screenshots.
