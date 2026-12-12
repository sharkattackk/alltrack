# alltrack

A local-only personal life organizer. Not built to scale, built to be useful.

Planned features:

- **Calendar / to-do** – events and tasks in one view
- **Subscription manager** – recurring charges and renewal reminders
- **Password manager** – encrypted vault (client-side encryption, careful key handling)

## Structure

| Folder | What it is | Run with |
| --- | --- | --- |
| `alltrack/` | React + Vite frontend | `npm run dev` |
| `alltrack-backend/` | FastAPI backend, CRUD against local MySQL | `uvicorn app.main:app --reload --port 8000` |

The Vite dev server proxies `/api/*` to the backend on port 8000, so the frontend always calls relative `/api` paths.

## First-time setup

Frontend:

```powershell
cd alltrack
npm install
npm run dev
```

Backend (see `alltrack-backend/README.md` for detail):

```powershell
cd alltrack-backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

The sidebar shows live backend status: API reachable, and whether MySQL is connected.
