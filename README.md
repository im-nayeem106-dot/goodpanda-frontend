# GoodPanda — Standalone Frontend (VS Code Live Server Ready)

A 100% frontend-only version of **GoodPanda** (Admin, Customer, Restaurant Owner, and Hub Operator pages) styled after the soft sky-blue Prostuti aesthetic, with an in-browser mock API and `localStorage` persistence.

## Run Immediately in VS Code Live Server

1. Open the `goodpanda-frontend` folder in VS Code (or open the workspace).
2. Right-click **`goodpanda-frontend/index.html`** and select **"Open with Live Server"** (or click **Go Live** in the bottom-right status bar).
3. Use the **Preview Role** switcher in the top header (or the demo buttons on the Log in page) to explore every role:
   - **Guest / Customer**: `customer@goodpanda.test` / `customer123`
   - **Restaurant Owner**: `owner1@goodpanda.test` / `owner123`
   - **Admin**: `admin@goodpanda.test` / `admin123`
   - **Hub Operator**: `hubop@goodpanda.test` / `hub123`

## Edit Source Code & Rebuild (Optional)

All editable React + CSS Module source files are inside `src/`:

```bash
npm install
npm run dev    # Live HMR dev server
npm run build  # Rebuilds static index.html + assets/ for VS Code Live Server
```
