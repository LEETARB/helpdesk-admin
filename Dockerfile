# Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# خلف البوابة الموحّدة تُقدَّم هذه الواجهة تحت /admin/
ENV VITE_API_BASE_URL=""
ENV VITE_BASE_PATH="/admin/"
RUN npm run build

# Serve stage (app is served under /admin/)
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html/admin
EXPOSE 80
