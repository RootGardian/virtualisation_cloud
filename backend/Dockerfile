# ==============================================================================
# Dockerfile - Medusa.js v2 Backend & Admin
# Optimisé pour Node 20 Alpine avec build multi-stage
# ==============================================================================

# --- Stage 1 : Dépendances & Build ---
FROM node:22-alpine AS builder

WORKDIR /app

# Dépendances système nécessaires pour certains modules natifs (sharp, etc.)
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install --legacy-peer-deps; fi

COPY . .

# Build de l'application Medusa v2 et du dashboard Admin (.medusa/server)
RUN npm run build

# --- Stage 2 : Image de production ---
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copier les dépendances, le code compilé et les fichiers de config
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.medusa ./.medusa
# Le dashboard Admin est servi par le serveur depuis /app/public/admin
# (ADMIN_RELATIVE_OUTPUT_DIR = "./public/admin") ; on le copie à l'emplacement attendu.
COPY --from=builder /app/.medusa/server/public ./public
COPY --from=builder /app/medusa-config.ts ./
COPY --from=builder /app/tsconfig.json ./
COPY --from=builder /app/src ./src
COPY docker-entrypoint.sh /app/docker-entrypoint.sh

# Normaliser les fins de ligne (utile sous Windows) et rendre exécutable
RUN sed -i 's/\r$//' /app/docker-entrypoint.sh && chmod +x /app/docker-entrypoint.sh

EXPOSE 9000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["npm", "run", "start"]

