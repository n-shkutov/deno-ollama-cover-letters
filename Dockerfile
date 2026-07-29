FROM denoland/deno:latest

WORKDIR /app

COPY deno.json deno.lock ./
RUN deno ci --prod --skip-types

COPY . .

CMD ["deno", "task", "start"]