# Same image as CI (.github/workflows): browsers, their system libraries and Node 24 are already inside.
# Keep the version equal to @playwright/test in package-lock.json; `npm run check:playwright-image` fails otherwise.
FROM mcr.microsoft.com/playwright:v1.63.0-noble

WORKDIR /app

# Only the dependencies live in the image. The code is mounted by docker-compose.yml, so a changed test runs
# without a rebuild; credentials come from .env when the container starts, never at build time.
COPY package.json package-lock.json ./
RUN npm ci

CMD ["npx", "playwright", "test"]
