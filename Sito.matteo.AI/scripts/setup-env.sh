#!/usr/bin/env bash
# Crea Sito.matteo.AI/.env sul server con segreti generati e hash bcrypt della password admin.
# Uso: ./scripts/setup-env.sh    (da eseguire una sola volta, vedi DEPLOY.md)
set -euo pipefail

script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
site_dir=$(dirname -- "$script_dir")
cd "$site_dir"

if [ -e .env ]; then
  echo "Errore: $site_dir/.env esiste gia', non lo sovrascrivo." >&2
  echo "Se vuoi rigenerarlo, prima spostalo: mv .env .env.bak" >&2
  exit 1
fi

command -v python3 >/dev/null 2>&1 || {
  echo "Errore: python3 non trovato." >&2
  exit 1
}

if command -v openssl >/dev/null 2>&1; then
  postgres_password=$(openssl rand -hex 24)
else
  postgres_password=$(python3 -c 'import secrets; print(secrets.token_hex(24))')
fi
secret_key=$(python3 -c 'import secrets; print(secrets.token_urlsafe(48))')

read -r -p "Admin username [matteo]: " admin_username
admin_username=${admin_username:-matteo}

# bcrypt in una venv temporanea: non tocca il Python di sistema (safe su PEP 668)
tmp_dir=$(mktemp -d)
trap 'rm -rf "$tmp_dir"' EXIT

if python3 -c 'import bcrypt' >/dev/null 2>&1; then
  hash_python=python3
elif python3 -m venv "$tmp_dir/venv" >/dev/null 2>&1 \
     && "$tmp_dir/venv/bin/pip" install -q bcrypt >/dev/null 2>&1; then
  hash_python="$tmp_dir/venv/bin/python"
else
  echo "Errore: impossibile installare bcrypt (serve python3-venv o pip)." >&2
  exit 1
fi

admin_password_hash=$("$hash_python" api/tools/hash_password.py)

umask 077
cat > .env <<EOF
# Generato da scripts/setup-env.sh il $(date -Iseconds). Non committare questo file.

# Password del database del sito. Non cambiarla dopo il primo deploy:
# e' quella con cui Postgres inizializza il volume sito-db-data.
POSTGRES_PASSWORD=$postgres_password

# Login admin per /admin
ADMIN_USERNAME=$admin_username
$admin_password_hash

# Almeno 32 caratteri casuali
SECRET_KEY=$secret_key

# Notifiche del modulo contatti (facoltative).
# Senza, i messaggi vengono salvati e li leggi in /admin -> Messaggi.
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=
NOTIFY_EMAIL=
EOF
chmod 600 .env

echo
echo "Creato $site_dir/.env (permessi 600)."
echo "Prossimo passo: GitHub -> Actions -> Deploy Automatico Sito AI -> Re-run all jobs."
