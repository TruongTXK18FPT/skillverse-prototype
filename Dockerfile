# Multi-stage build for React frontend
FROM node:20-slim AS build

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (including dev dependencies for build)
RUN npm ci --no-audit --no-fund

# Copy source code (.env is excluded via .dockerignore)
COPY . .

# Public build-time configuration ONLY (never pass secrets as Vite env vars)
ARG VITE_BACKEND_URL
ARG VITE_FRONTEND_URL=https://skillverse.vn
ARG VITE_GOOGLE_CLIENT_ID
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL \
    VITE_FRONTEND_URL=$VITE_FRONTEND_URL \
    VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID

# Build the application
RUN npm run build

# Production stage with hardened, supported Nginx (master binds port 80, workers run as unprivileged nginx)
FROM nginx:1.27-alpine

# Install curl for healthcheck
RUN apk --no-cache add curl

# Copy hardened nginx configuration & shared security headers
COPY nginx.conf /etc/nginx/nginx.conf
COPY security-headers.conf /etc/nginx/security-headers.conf

# Copy built app from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Grant write permissions strictly to directories needed by nginx worker user
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d && \
    touch /var/run/nginx.pid && \
    chown nginx:nginx /var/run/nginx.pid

# Expose container port 80 (required by outer VPS reverse proxy on Docker network)
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD curl -f http://127.0.0.1:80/health || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]