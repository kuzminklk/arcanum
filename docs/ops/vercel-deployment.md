# Vercel deployment runbook

Operational runbook for publishing **«Арканум»** (`Arcanum`) on Vercel from the standalone GitHub repository. Contains **no secret values**.

- **Repository:** <https://github.com/kuzminklk/tarot> (public, default branch `main`, numeric GitHub ID `1511882373`)
- **Clone URLs:** `https://github.com/kuzminklk/tarot.git` (HTTPS) — `git@github.com:kuzminklk/tarot.git` (SSH)
- **Vercel account:** `kuzminklk`, scope/team: `kuzminklk-projects` (`team_eKHdlzyIpIXyna81thEhuUi0`)
- **Vercel project:** `tarot` (`prj_4kjWkVBPHymAN2thTIUUIpVkGgTr`, framework Next.js, root directory `./`)
- **Canonical production URL:** <https://tarot-beta-seven.vercel.app>
- **Status (2026-12-26): v1.0 live.** Initial production deployment `dpl_FFMzNe5aYGHJGjhqXQaKzDMnuncZ` reached `READY` and passed full route, CSP header and `/api/oracle` verification (see [docs/qa/2026-12-26-launch.md](../qa/2026-12-26-launch.md)).

## Project settings

| Setting                  | Value                                                  |
| ------------------------ | ------------------------------------------------------ |
| Team / scope             | `kuzminklk-projects` (`team_eKHdlzyIpIXyna81thEhuUi0`) |
| Project name             | `tarot` (`prj_4kjWkVBPHymAN2thTIUUIpVkGgTr`)           |
| Framework preset         | `nextjs`                                               |
| Root Directory           | `./` (standalone app root)                             |
| Install Command          | `pnpm install` (`pnpm@11.2.2`)                         |
| Build Command            | `pnpm build`                                           |
| Node.js Version          | `24.x` / `26.x`                                        |
| Production Branch        | `main`                                                 |
| Public Production Domain | `tarot-beta-seven.vercel.app`                          |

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
  curl -sS -o /dev/null -w "/$l -> %{http_code}\n" "https://tarot-beta-seven.vercel.app/$l"
  curl -sS -o /dev/null -w "/$l/deck -> %{http_code}\n" "https://tarot-beta-seven.vercel.app/$l/deck"
  curl -sS -o /dev/null -w "/$l/credits -> %{http_code}\n" "https://tarot-beta-seven.vercel.app/$l/credits"
done
```

## Security rules

- Never commit `.env*`, `.vercel/`, API tokens or `~/.config/digital-belarus/` files.
- Keep `main` passing `pnpm check` and `pnpm build` on every commit.
