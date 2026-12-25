# Vercel deployment runbook

Operational runbook for publishing **«Арканум»** (`Arcanum`) on Vercel from the standalone GitHub repository. Contains **no secret values**.

- **Repository:** <https://github.com/kuzminklk/tarot> (public, default branch `main`)
- **Clone URLs:** `https://github.com/kuzminklk/tarot.git` (HTTPS) — `git@github.com:kuzminklk/tarot.git` (SSH)
- **Vercel account:** `kuzminklk`, scope/team: `kuzminklk-projects` (`team_eKHdlzyIpIXyna81thEhuUi0`)
- **Framework:** Next.js 16 (App Router), root directory `./`

## Project settings

| Setting           | Value                                                  |
| ----------------- | ------------------------------------------------------ |
| Team / scope      | `kuzminklk-projects` (`team_eKHdlzyIpIXyna81thEhuUi0`) |
| Project name      | `tarot`                                                |
| Framework preset  | `nextjs`                                               |
| Root Directory    | `./` (standalone app root)                             |
| Install Command   | `pnpm install` (`pnpm@11.2.2`)                         |
| Build Command     | `pnpm build`                                           |
| Node.js Version   | `24.x`                                                 |
| Production Branch | `main`                                                 |

## Optional environment variables

The application deploys and works **with zero required environment variables** thanks to the built-in Symbolic Arcana Synthesis Engine. To activate server-hosted live LLM generation or the Telegram Bot webhook, configure any of the following encrypted variables in Vercel → Project → Settings → Environment Variables:

| Variable                                              | Purpose                                                                  |
| ----------------------------------------------------- | ------------------------------------------------------------------------ |
| `GEMINI_API_KEY`                                      | Activates Google Gemini (`gemini-2.5-flash` by default) in `/api/oracle` |
| `DEEPSEEK_API_KEY`                                    | Activates DeepSeek (`deepseek-chat`) in `/api/oracle`                    |
| `OPENAI_API_KEY`                                      | Activates OpenAI (`gpt-4o-mini`) in `/api/oracle`                        |
| `ORACLE_API_KEY` / `ORACLE_BASE_URL` / `ORACLE_MODEL` | Activates any OpenAI-compatible provider (e.g. OpenRouter)               |
| `TELEGRAM_BOT_TOKEN`                                  | Enables `/api/telegram` Bot webhook for a dedicated Tarot bot            |
| `TELEGRAM_WEBHOOK_SECRET`                             | Optional `X-Telegram-Bot-Api-Secret-Token` verification string           |

## Post-deploy verification

```bash
for l in ru be en; do
  curl -sS -o /dev/null -w "/$l -> %{http_code}\n" "https://<production-domain>/$l"
  curl -sS -o /dev/null -w "/$l/deck -> %{http_code}\n" "https://<production-domain>/$l/deck"
  curl -sS -o /dev/null -w "/$l/credits -> %{http_code}\n" "https://<production-domain>/$l/credits"
done
```

## Security rules

- Never commit `.env*`, `.vercel/`, API tokens or `~/.config/digital-belarus/` files.
- Keep `main` passing `pnpm check` and `pnpm build` on every commit.
