<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: light)" srcset="metro/out/map-tall-light.svg">
  <source media="(max-width: 600px)" srcset="metro/out/map-tall-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="metro/out/map-wide-light.svg">
  <img src="metro/out/map-wide-dark.svg" width="100%" alt="Tazim Hossen, software engineer in Dhaka. A metro map where each station is a shipped project and each line is a technology they share: TypeScript, PostgreSQL, real time, Windows, and an AI line under construction for the thesis.">
</picture>

[tazim.dev](https://tazim.dev) · [LinkedIn](https://www.linkedin.com/in/tazimhossen/) · [contact@tazim.dev](mailto:contact@tazim.dev) · [Telegram](https://t.me/tazimhossen001)

I am a final year CSE student at Daffodil International University, graduating Spring 2027, and I am writing my thesis in AI and data science. Most of what I know I learned by building things and then having to keep them working. The stations above are those things.

## Stations

<picture>
  <source media="(max-width: 600px)" srcset="metro/out/board-tall.svg">
  <img src="metro/out/board-wide.svg" width="100%" alt="Status board showing which of the seven projects answered at the last weekly check">
</picture>

Each sign opens the project.

<a href="https://www.thunderchat.tech">
<picture>
  <source media="(max-width: 600px)" srcset="metro/out/sign-thunder-tall.svg">
  <img src="metro/out/sign-thunder-wide.svg" width="100%" alt="Thunder station sign">
</picture>
</a>

**[Thunder](https://www.thunderchat.tech)** is the invite-only messenger my friends and I use every day. Mind the gap: the server numbers every message, so a phone that drops offline asks for exactly the ones it missed. Voice and video run on WebRTC, with a TURN fallback because mobile carriers here put users behind NAT. The API is NestJS and Socket.IO, and the Next.js and Kotlin clients share one contract.

<a href="https://varsityadda.online">
<picture>
  <source media="(max-width: 600px)" srcset="metro/out/sign-varsityadda-tall.svg">
  <img src="metro/out/sign-varsityadda-wide.svg" width="100%" alt="VarsityAdda station sign">
</picture>
</a>

**[VarsityAdda](https://varsityadda.online)** is an anonymous campus chat for students at 628 institutions in Bangladesh, with no ads and no login to start talking. Chats live in server memory and vanish when you leave, unless someone reports them. Two people can save each other as friends only if both agree and both verify a university email. Topics that students upvote during the day open as live rooms at 9 PM, and the filter catches abuse in Bangla, Banglish and English. React 19, Node.js WebSockets and PostgreSQL, with 31,960 visits by 25 December 2026.

<a href="https://forumbd.online">
<picture>
  <source media="(max-width: 600px)" srcset="metro/out/sign-forumbd-tall.svg">
  <img src="metro/out/sign-forumbd-wide.svg" width="100%" alt="Forum BD station sign">
</picture>
</a>

**[Forum BD](https://forumbd.online)** is a community forum for Bangladesh, live with members. Row-level security guards every public table, so Postgres itself refuses a query the app forgot to check. Sign-in limits use a hash of IP and device, and raw IPs never reach the database. Built with TanStack Start, React 19 and Supabase.

<a href="https://www.intcart.shop">
<picture>
  <source media="(max-width: 600px)" srcset="metro/out/sign-intcart-tall.svg">
  <img src="metro/out/sign-intcart-wide.svg" width="100%" alt="IntCart station sign">
</picture>
</a>

**[IntCart](https://www.intcart.shop)** is the store and admin system behind my own e-commerce business. Checkout is one interactive transaction, optimistic locking stops two buyers from taking the last item, and orders keep a snapshot of their lines so old invoices stay correct. Admin accounts need TOTP. Next.js, PostgreSQL and Prisma.

<a href="https://tazim.dev/retinarest">
<picture>
  <source media="(max-width: 600px)" srcset="metro/out/sign-retinarest-tall.svg">
  <img src="metro/out/sign-retinarest-wide.svg" width="100%" alt="RetinaRest station sign">
</picture>
</a>

**[RetinaRest](https://tazim.dev/retinarest)** makes Windows users follow the 20-20-20 eye rule. The timer is a state machine saved to SQLite, so a crash or reboot does not lose the session. Guest mode is fully local, and signing in adds sync through Supabase. Now at <!--retinarest-version-->v1.2.0<!--/-->, after <!--retinarest-releases-->16<!--/--> releases that update silently.

<a href="https://github.com/cthboss001/texai">
<picture>
  <source media="(max-width: 600px)" srcset="metro/out/sign-texai-tall.svg">
  <img src="metro/out/sign-texai-wide.svg" width="100%" alt="texAi station sign">
</picture>
</a>

**[texAi](https://github.com/cthboss001/texai)** rewrites text in place in any Windows app. Select it, press Ctrl+Alt+G, and a local Ollama model replaces the selection. Your clipboard comes back afterwards and nothing leaves the machine. C#, .NET 8 and WPF, now at <!--texai-version-->v2.0.4<!--/-->.

<a href="https://movies.tazim.dev">
<picture>
  <source media="(max-width: 600px)" srcset="metro/out/sign-movievault-tall.svg">
  <img src="metro/out/sign-movievault-wide.svg" width="100%" alt="MovieVault station sign">
</picture>
</a>

**[MovieVault](https://movies.tazim.dev)** holds every film I have rated on IMDb and Letterboxd in one archive. It merges the two exports, catches duplicates, fills the gaps from TMDB, and shows what I actually watch by genre and year.

Thunder, VarsityAdda, Forum BD, IntCart and RetinaRest are private repositories. I share the source on request.

<details>
<summary>The rest of the toolbox</summary>

| Area | What I have used |
|---|---|
| Languages | TypeScript, JavaScript, Kotlin, C#, C++, C, Python, Bash |
| Backend | NestJS, Node.js, Socket.IO, WebSockets, WebRTC, OAuth 2.0, Prisma, JWT, ffmpeg |
| Web | Next.js, React, Vite, TanStack Start, Tailwind CSS, Three.js, Zustand, NextAuth.js |
| Mobile and desktop | Jetpack Compose, Hilt, Retrofit, FCM, Electron, .NET 8, WPF |
| Data | PostgreSQL, SQLite, MySQL, IndexedDB, Supabase |
| Running it | Docker, Vercel, Fly.io, Heroku, Cloudflare Pages and R2, Vitest, Git, Linux |

</details>

## Ridership

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: light)" srcset="metro/out/ridership-tall-light.svg">
  <source media="(max-width: 600px)" srcset="metro/out/ridership-tall-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="metro/out/ridership-wide-light.svg">
  <img src="metro/out/ridership-wide-dark.svg" width="100%" alt="GitHub contributions over the last year as a chart, one column per week">
</picture>

On campus I was 1st runner-up at the 2024 DIU Project Showcase with AgroMotion, a data structures project in C++, and a finalist in two programming contests: [Unlock the Algorithm](https://toph.co/c/diu-unlock-the-algorithm-fall-24-final/standings) (2024) and [Take Off](https://toph.co/c/take-off-fall-23-final/standings) (2023).

<sub>Everything on this page is drawn by [about 300 lines of plain Node](metro/build.mjs) from live data. No stat-card services, so nothing here breaks when someone else's server does.</sub>
