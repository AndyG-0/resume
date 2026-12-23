# The e2e service in .preview/compose.yaml. Same Playwright version as the image (1.66.1), so the browsers it ships
# are the ones the tests use, and the same image as the owner's other repos, so the server keeps one copy.
FROM mcr.microsoft.com/playwright:v1.66.1-noble@sha256:6e51ecafc37cbc4a35e851b5610767561f89e7f0de7d2e91032b74a24f854199
WORKDIR /e2e
RUN chown pwuser:pwuser /e2e
USER pwuser
COPY --chown=pwuser:pwuser package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY --chown=pwuser:pwuser . .
CMD ["npx", "playwright", "test"]
