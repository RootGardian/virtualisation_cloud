#!/bin/sh
set -e

echo "Exécution des migrations de base de données Medusa v2..."
npx medusa db:migrate

echo "Démarrage du serveur Medusa..."
exec "$@"

