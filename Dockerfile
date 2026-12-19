# Production image of the resume site, used by the per-PR preview (.preview/compose.yaml). GitHub Pages deploys are
# unchanged: they still go through .github/workflows/deploy.yml.
#
# Stage 1 runs the repo's own `npm run build` (minified HTML, CSS and JS into dist/). Only the three minifiers it
# calls are installed, at pinned versions inside package.json's ranges, in a separate folder: the full
# devDependencies (Lighthouse CI, imagemin, live-server, ...) aren't needed to build and there is no lockfile.
FROM node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS build
WORKDIR /tools
RUN npm install --no-save --no-package-lock --no-audit --no-fund \
        html-minifier-terser@7.2.0 clean-css-cli@5.6.3 terser@5.51.4
ENV PATH=/tools/node_modules/.bin:$PATH
WORKDIR /src
COPY package.json index.html styles.css script.js ./
# The minifiers write into dist/ but none of them creates it, so make it first.
RUN mkdir -p dist && npm run build

# Stage 2 serves dist/ with nginx as a non-root user (uid 101) on port 8080.
FROM nginxinc/nginx-unprivileged:1.29-alpine@sha256:0c79d56aee561a1d81c63f00eee5fb5fe29279560cdc55e91425133104c7fbe6
COPY --from=build /src/dist/ /usr/share/nginx/html/
EXPOSE 8080
