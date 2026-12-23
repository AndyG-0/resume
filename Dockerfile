# Production image of the resume site, used by the per-PR preview (.preview/compose.yaml). GitHub Pages deploys are
# unchanged: they still go through .github/workflows/deploy.yml.
#
# Stage 1 runs the repo's own `npm run build` (minified HTML, CSS and JS plus robots.txt and sitemap.xml into dist/),
# with the exact tool versions from package-lock.json.
FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY index.html styles.css script.js ./
COPY scripts/ scripts/
RUN npm run build

# Stage 2 serves dist/ with nginx as a non-root user (uid 101) on port 8080.
FROM nginxinc/nginx-unprivileged:1.29-alpine@sha256:0c79d56aee561a1d81c63f00eee5fb5fe29279560cdc55e91425133104c7fbe6
COPY --from=build /src/dist/ /usr/share/nginx/html/
EXPOSE 8080
