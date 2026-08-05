FROM node:22-alpine

WORKDIR /app

COPY . .

RUN rm -f pnpm-workspace.yaml && npm install -g pnpm@8 && pnpm install

EXPOSE 5173

CMD ["pnpm", "run", "dev", "--host", "0.0.0.0"]