# Production image of the resume site, used by the per-PR preview (.preview/compose.yaml). GitHub Pages deploys are
# unchanged: they still go through .github/workflows/deploy.yml.
#
# Stage 1 runs the repo's own `npm run build` (minified HTML, CSS and JS plus robots.txt and sitemap.xml into dist/),
# with the exact tool versions from package-lock.json.
FROM node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY index.html styles.css script.js ./
COPY scripts/ scripts/
RUN npm run build

# Stage 2 serves dist/ with nginx as a non-root user (uid 101) on port 8080.
FROM nginxinc/nginx-unprivileged:1.31-alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e
COPY --from=build /src/dist/ /usr/share/nginx/html/
# The base already runs as uid 101 (user nginx); stated here so the image doesn't silently go back to root if the
# base ever changes. Numeric, so runtimes that require a non-root uid can check it without reading /etc/passwd.
USER 101
EXPOSE 8080
