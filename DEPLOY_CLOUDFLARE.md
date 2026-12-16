# Publicar no Cloudflare Pages (grátis)

O código continua no GitHub. O Cloudflare liga-se ao repositório e publica sozinho a cada push.

1. cloudflare.com → conta gratuita → **Workers & Pages → Create → Pages → Connect to Git** → escolher o repositório `rickrattle-site`.
2. Build settings: **Framework preset: None**, **Build command: (vazio)**, **Build output directory: `/`** (raiz).
3. **Settings → Environment variables** (Production), copiar da Vercel:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `BARRACA_ADMIN_PASSWORD`
   - `TWITCH_CLIENT_ID`
   - `TWITCH_CLIENT_SECRET`
   - `UNIVERSIDADE_ADMIN_KEY`
4. **Custom domains → Set up a domain → rickrattle.com**. Se o DNS não estiver no Cloudflare, ele pede para mudar os nameservers (é grátis) ou para criar um CNAME.
5. Depois de ativo: Search Console → enviar `https://rickrattle.com/sitemap.xml`.

Quando alterares conteúdo/SEO das rotas principais, corre `node tools/build-static.mjs` (local) e envia as pastas geradas para o GitHub.
Pastas do repositório que o Cloudflare usa: `functions/` (APIs), `server-lib/` (código das APIs). Já podes apagar `api/` e `vercel.json`.
