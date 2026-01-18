# ============================
# 🏗️ Build Stage (Vite)
# ============================
FROM node:22-alpine AS build

WORKDIR /app

# Skip hooks/CI noise during install; DO NOT set NODE_ENV=production here
ENV HUSKY=0
ENV CI=true
ENV BROWSER=none

# Copy lockfile & manifest first for better caching
COPY package*.json ./

# Install exact deps including devDependencies, but skip lifecycle scripts (so "prepare" won't run)
RUN npm ci --include=dev --ignore-scripts

# Copy the rest of the source
COPY . .

# ---- Build-time envs for Vite (baked into the bundle) ----
# Pass at build: --build-arg VITE_API_URL=http://api:8000/api/v1
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Build the app (outputs to /app/dist)
RUN npm run build


# ============================
# 🚀 Serve Stage (Nginx)
# ============================
FROM nginx:1.27-alpine

# Optional runtime env
ENV NODE_ENV=production

# Minimal SPA nginx config (fallback to index.html, cache assets)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
