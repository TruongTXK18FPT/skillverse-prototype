# Multi-stage build for React frontend
FROM node:20-alpine AS build

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (including dev dependencies for build)
RUN npm ci --silent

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

# Production stage with hardened, supported Nginx + Brotli (runs non-root on port 8080)
FROM nginx:1.27-alpine

# Install curl for healthcheck and Brotli module for Nginx
RUN apk --no-cache add curl nginx-mod-http-brotli

# Copy hardened nginx configuration & shared security headers
COPY nginx.conf /etc/nginx/nginx.conf
COPY security-headers.conf /etc/nginx/security-headers.conf

# Copy built app from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Grant write permissions strictly to directories needed by unprivileged nginx user
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    chown -R nginx:nginx /etc/nginx/conf.d && \
    touch /var/run/nginx.pid && \
    chown nginx:nginx /var/run/nginx.pid

# Drop root privileges — run as unprivileged nginx user
USER nginx

# Expose unprivileged container port (bind 127.0.0.1:3000:8080 on host)
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD curl -f http://127.0.0.1:8080/health || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]