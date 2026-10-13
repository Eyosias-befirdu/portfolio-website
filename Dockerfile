# Multi-stage Docker build for portfolio
FROM python:3.11-slim as backend

# Set work directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy backend requirements and install Python dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source
COPY backend/ ./backend/

# Frontend stage
FROM nginx:alpine as frontend

# Copy frontend files
COPY index.html /usr/share/nginx/html/
COPY script.js /usr/share/nginx/html/
COPY styles.css /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/

# Copy custom nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Production stage
FROM python:3.11-slim as production

WORKDIR /app

# Install nginx and system dependencies
RUN apt-get update && apt-get install -y \
    nginx \
    gcc \
    supervisor \
    && rm -rf /var/lib/apt/lists/*

# Copy backend dependencies and code
COPY --from=backend /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages
COPY --from=backend /usr/local/bin /usr/local/bin
COPY backend/ ./backend/

# Copy frontend files
COPY --from=frontend /usr/share/nginx/html /usr/share/nginx/html

# Copy configuration files
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY nginx.conf /etc/nginx/nginx.conf

# Create necessary directories
RUN mkdir -p /var/log/supervisor /run/nginx

# Expose ports
EXPOSE 80

# Start supervisor to manage both nginx and uvicorn
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]