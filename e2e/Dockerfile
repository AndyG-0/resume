# The e2e service in .preview/compose.yaml. Same Playwright version as the image (1.63.0), so the browsers it ships
# are the ones the tests use, and the same image as the owner's other repos, so the server keeps one copy.
FROM mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27
WORKDIR /e2e
RUN chown pwuser:pwuser /e2e
USER pwuser
COPY --chown=pwuser:pwuser package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY --chown=pwuser:pwuser . .
CMD ["npx", "playwright", "test"]
