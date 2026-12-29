#!/bin/sh
# Respaldo nocturno: copia completa de la base (Neon) comprimida, subida a Cloud Storage.
# Corre como Cloud Run Job; el bucket guarda versiones y borrado suave de 30 días.
set -eu
# Si pg_dump falla a la mitad, falla todo: sin esto, gzip "tapaba" el error.
set -o pipefail

FECHA=$(date -u +%Y-%m-%d_%H%M)
ARCHIVO="/tmp/gimnasio_${FECHA}.sql.gz"

# Con permisos incluidos: sin ellos, la base restaurada no dejaría entrar a la app (app_gimnasio).
pg_dump "$DATABASE_URL" --no-owner --quote-all-identifiers | gzip -9 > "$ARCHIVO"

# Se revisa antes de subirlo: comprimido sano, con la tabla de auditoría y con la marca que pg_dump escribe al terminar.
# (grep sin -q: con -q cerraría la tubería antes de tiempo y pipefail lo tomaría como error.)
incompleto() { echo "Respaldo incompleto: $1" >&2; exit 1; }
gzip -t "$ARCHIVO" || incompleto "el archivo está dañado"
gunzip -c "$ARCHIVO" | grep 'CREATE TABLE "public"."auditoria"' > /dev/null || incompleto "falta la tabla de auditoría"
gunzip -c "$ARCHIVO" | tail -n 20 | grep -e '-- PostgreSQL database dump complete' > /dev/null || incompleto "falta la marca final"

TOKEN=$(curl -sf -H "Metadata-Flavor: Google" \
  "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token" | sed 's/.*"access_token":"\([^"]*\)".*/\1/')

curl -sf -X POST -H "Authorization: Bearer ${TOKEN}" -H "Content-Type: application/gzip" \
  --data-binary @"$ARCHIVO" \
  "https://storage.googleapis.com/upload/storage/v1/b/${BUCKET}/o?uploadType=media&name=neon/gimnasio_${FECHA}.sql.gz" > /dev/null

echo "Respaldo subido: gs://${BUCKET}/neon/gimnasio_${FECHA}.sql.gz ($(du -h "$ARCHIVO" | cut -f1))"
