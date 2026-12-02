# Deploy on a VPS

Install Docker Engine and the Docker Compose plugin on the VPS, then clone this repo.

```sh
cp .env.docker.example .env.docker
```

Set a long alphanumeric `POSTGRES_PASSWORD` and a `NEXT_PUBLIC_TEACHER_PIN` in `.env.docker`, then start the app:

```sh
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker run --rm migrate npx prisma db seed
```

Run the seed command once for a new database. It syncs the starter questions; don't repeat it after teachers have edited questions.

The app listens on port `3000` by default. Put a reverse proxy such as Caddy or Nginx in front for HTTPS, and allow inbound traffic only through that proxy. Back up the `postgres_data` volume regularly.

`NEXT_PUBLIC_TEACHER_PIN` is included in browser JavaScript, so it only hides the teacher UI; it is not server-side authentication.
