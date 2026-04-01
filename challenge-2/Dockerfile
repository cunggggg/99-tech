# ---- Builder ----
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ---- Production ----
FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm install --omit=dev && apk add --no-cache netcat-openbsd

# Copy compiled TypeScript app
COPY --from=builder /app/dist ./dist

# Copy sequelize-cli files (plain JS — no compilation needed)
COPY .sequelizerc ./.sequelizerc
COPY db ./db

# Copy entrypoint
COPY entrypoint.sh ./entrypoint.sh
RUN chmod +x entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["./entrypoint.sh"]
