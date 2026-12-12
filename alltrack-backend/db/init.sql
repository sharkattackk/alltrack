-- One-time setup. Run as root (PowerShell):
--   & "$bin\mysql.exe" -u root -p -e "source db/init.sql"
--
-- Creates the database and a dedicated app user so the backend never runs as root.
-- Change the password here and in alltrack-backend/.env (ALLTRACK_DB_PASSWORD).

CREATE DATABASE IF NOT EXISTS alltrack
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'alltrack'@'localhost' IDENTIFIED BY '#(SourKey)#';

GRANT ALL PRIVILEGES ON alltrack.* TO 'alltrack'@'localhost';

FLUSH PRIVILEGES;
