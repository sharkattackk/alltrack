# alltrack-backend

FastAPI backend for alltrack. Talks to a local MySQL server and serves JSON under `/api`.

## Setup

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # then edit credentials
```

Create the database once in MySQL:

```sql
CREATE DATABASE alltrack CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## Run

```powershell
uvicorn app.main:app --reload --port 8000
```

- Interactive docs: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/api/health

The frontend dev server proxies `/api/*` to this process, so no CORS setup is needed in the browser during development.

## Layout

```
app/
  main.py        app factory, CORS, router registration, startup table creation
  config.py      settings loaded from .env (ALLTRACK_ prefix)
  routers/       one file per feature, each exposing `router`
  schemas/       Pydantic request/response models (one file per feature)
db/
  base.py        declarative Base (dataclass-mapped) and shared mixins
  session.py     engine, session dependency, connectivity check, create_all
  tables/        one file per table; register each in tables/__init__.py
  init.sql       one-time database + user creation
```

## Defining a table

Tables are SQLAlchemy 2.0 dataclasses. Add a file under `db/tables/`, subclass `TimestampMixin, Base`,
and import it in `db/tables/__init__.py`. Missing tables are created automatically when the backend
starts (existing tables are never altered, so column changes need a manual `ALTER TABLE` or a migration
tool such as Alembic).

```python
class Thing(TimestampMixin, Base):
    __tablename__ = "things"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True, init=False, sort_order=-1)
    name: Mapped[str] = mapped_column(String(120))                 # required, no default
    note: Mapped[str | None] = mapped_column(Text, default=None)    # optional
```

Dataclass rules apply: fields without a default come before fields with one. Columns the database
fills in (`id`, timestamps) use `init=False` so they are not constructor arguments.

## MySQL on Windows

Check what is installed and whether it is running:

```powershell
.\scripts\check-mysql.ps1
```

### Install (winget)

```powershell
winget install --id Oracle.MySQL -e
```

This installs MySQL Server under `C:\Program Files\MySQL\MySQL Server <version>\`. If the installer did
not create a Windows service (check with the script above), initialise the data directory and register
the service yourself from an **Administrator** PowerShell:

```powershell
$bin = (Get-ChildItem "C:\Program Files\MySQL\MySQL Server*\bin" | Select-Object -First 1).FullName
& "$bin\mysqld.exe" --initialize-insecure --console   # creates data dir, root has no password yet
& "$bin\mysqld.exe" --install MySQL
Start-Service MySQL
& "$bin\mysql.exe" -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED BY 'pick-a-root-password';"
```

Optionally add `$bin` to your PATH so `mysql` works from any terminal.

### Create the database and app user

```powershell
& "$bin\mysql.exe" -u root -p -e "source db/init.sql"
```

PowerShell has no `<` input redirection, so the file is loaded with MySQL's own `source` command.
Edit the password in `db/init.sql` before running it, then put the same value in `.env` as
`ALLTRACK_DB_PASSWORD`. The backend connects as the `alltrack` user, not root.

### Alternative: Docker

If you would rather not install a service, start Docker Desktop and run:

```powershell
docker run -d --name alltrack-mysql -p 3306:3306 `
  -e MYSQL_ROOT_PASSWORD=pick-a-root-password `
  -e MYSQL_DATABASE=alltrack `
  -e MYSQL_USER=alltrack -e MYSQL_PASSWORD=change-me `
  -v alltrack-mysql-data:/var/lib/mysql `
  mysql:8.4
```

That already creates the database and user, so `db/init.sql` is not needed.

### Day-to-day

```powershell
Start-Service MySQL      # or: net start MySQL   (Administrator)
Stop-Service MySQL
```

## Password vault

The vault is a standard KeePass file (`.kdbx`, KDBX 4, Argon2 + AES-256) managed with `pykeepass`.
It can also be opened with KeePassXC, Strongbox, or KeePassDX if this app is ever unavailable.

- Working copy: `ALLTRACK_VAULT_PATH` (default `data/alltrack.kdbx`, git-ignored).
- Durable copy: the S3 object `ALLTRACK_VAULT_S3_BUCKET` / `ALLTRACK_VAULT_S3_KEY`. Every save uploads;
  every unlock downloads the latest first. If an upload fails the status reports `pending_upload`
  and the Passwords page offers a retry.
- Leave the bucket blank for local-only mode.
- The master password is sent from the browser to this local backend over localhost, used to open the
  file in memory, and never written anywhere. The vault auto-locks after
  `ALLTRACK_VAULT_AUTO_LOCK_MINUTES` of inactivity and whenever the backend restarts.

### S3 setup

1. Create a bucket with Block Public Access on and versioning enabled (versioning keeps every
   previous copy of the vault, which protects against a bad write).
2. Create an IAM user with only this policy, replacing the bucket name:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["s3:GetObject", "s3:PutObject"], "Resource": "arn:aws:s3:::YOUR-BUCKET/alltrack.kdbx" },
    { "Effect": "Allow", "Action": ["s3:ListBucket"], "Resource": "arn:aws:s3:::YOUR-BUCKET" }
  ]
}
```

3. Put the access key in `.env` (`ALLTRACK_AWS_ACCESS_KEY_ID`, `ALLTRACK_AWS_SECRET_ACCESS_KEY`,
   `ALLTRACK_AWS_REGION`) along with `ALLTRACK_VAULT_S3_BUCKET`, then restart the backend.
4. Open the Passwords page and create the vault. The status badge shows "Synced to S3" once the
   first upload succeeds.
