# Deploy on a VPS

Install Docker Engine and the Docker Compose plugin on the VPS, then clone this repo.
The existing Caddy container must be attached to a Docker network named `caddy`.

```sh
cp .env.docker.example .env.docker
```

In Supabase, open **Connect** and copy the **Session pooler** connection string for an IPv4-only VPS (or the direct connection string if the VPS supports IPv6). Put it in `DATABASE_URL` in `.env.docker`; URL-encode reserved characters in the password. Also set `NEXT_PUBLIC_TEACHER_PIN`, then start the app:

```sh
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker run --rm migrate npx prisma db seed
```

Run the seed command once for a new database. It syncs the starter questions; don't repeat it after teachers have edited questions.

Configure the existing Caddy instance to route your hostname to `eduplay:3000`:

```caddyfile
eduplay.example.com {
    reverse_proxy eduplay:3000
}
```

Replace `eduplay.example.com` with your domain and point its DNS to the VPS. The app has no published host port; Caddy reaches its unique `eduplay:3000` alias over the shared `caddy` network. Supabase hosts the database and its backups.

`NEXT_PUBLIC_TEACHER_PIN` is included in browser JavaScript, so it only hides the teacher UI; it is not server-side authentication.
