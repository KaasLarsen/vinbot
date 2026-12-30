# vinbot.dk

`vinbot.dk` og `www.vinbot.dk` sender alle stier permanent videre til [https://www.saltet.dk/](https://www.saltet.dk/).

Dette repository er kun et redirect. Der er ingen Next.js-app, intet katalog og ingen cron-jobs.

## Deploy

Push til `main` deployer automatisk til Vercel production.

## Redirect

Hver URL på apex og `www` skal svare **308** med `Location: https://www.saltet.dk/`. Kendte scraper-user-agents afvises stadig af WAF-reglen i `vercel.json`.
