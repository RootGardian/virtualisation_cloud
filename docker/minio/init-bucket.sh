#!/bin/sh
# Script d'initialisation du bucket MinIO public pour les médias Medusa
set -e

MINIO_HOST="${MINIO_HOST:-http://minio:9000}"
MINIO_USER="${MINIO_ROOT_USER:-minioadmin}"
MINIO_PASS="${MINIO_ROOT_PASSWORD:-minioadmin_strong_password_change_me}"
BUCKET="${MINIO_BUCKET:-medusa-media}"

mc alias set local "$MINIO_HOST" "$MINIO_USER" "$MINIO_PASS"
mc mb --ignore-existing "local/$BUCKET"
mc anonymous set download "local/$BUCKET"

echo "Bucket MinIO '$BUCKET' prêt avec accès public en lecture."

