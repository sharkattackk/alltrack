# alltrack (frontend)

React 19 + Vite. Plain JavaScript, CSS Modules, `react-router-dom` for routing, `lucide-react` for icons.

```powershell
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build
```

## Conventions

- One component per file, `export default`, colocated `*.module.css`.
- `src/components/` – reusable building blocks (no page-specific logic).
- `src/features/<feature>/` – components and helpers that belong to one feature (forms, tables, stat maths).
- `src/pages/<Feature>/<Feature>Page.jsx` – one folder per route; pages compose features and components.
- `src/utils/` – pure helpers (formatting, etc.).
- `src/layouts/` – app shell (sidebar + content outlet).
- `src/api/` – one file per backend resource, all going through `client.js`.
- `src/hooks/` – shared React hooks.
- `src/config/` – static app configuration (navigation, etc.).

All API calls use relative `/api/...` paths; Vite proxies them to the backend on port 8000 (see `vite.config.js`).
