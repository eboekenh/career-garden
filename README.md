<div align="center">

# 🌷 Career Garden · Karrieregarten

**A calm, bilingual workspace for career orientation and job search.**
Collect opportunities, set priorities, keep mentoring insights and plan your next steps in one place.

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![No dependencies](https://img.shields.io/badge/dependencies-none-26715f)
![Languages](https://img.shields.io/badge/UI-EN%20%7C%20DE-7d4568)
![License: MIT](https://img.shields.io/badge/license-MIT-a96e27)

<!-- Live demo: add your Netlify or Google Sites link here, e.g.
**[▶ Live demo](https://your-site.netlify.app)**
-->

![Career Garden overview](docs/screenshots/overview-en.png)

</div>

## Why I built it

Many professionals keep career information in too many places: saved job ads in bookmarks, notes in documents, mentoring feedback in chats and events in a calendar. That makes it hard to compare options and to see what to do next.

Career Garden brings these pieces together. It treats job search as a process of exploration and decision making, not only as a list of applications.

## Features

| Area | What you can do |
| --- | --- |
| **Opportunities** | Add, edit and delete roles. Search, filter by category and status, sort by fit score. |
| **Priorities** | Build a shortlist and reorder it by importance. |
| **Mentoring** | Keep discussion topics, insights and agreed actions from mentoring sessions. |
| **Events** | See upcoming career events and learning activities. |
| **Career compass** | Write down role themes, strengths, working conditions and boundaries. Every text is editable. |
| **Backup** | Export all data as JSON and import it on another device. |
| **Languages** | Switch between English and German at any time. |

## Screenshots

| Opportunities | Priorities |
| --- | --- |
| ![Opportunities](docs/screenshots/opportunities-en.png) | ![Priorities](docs/screenshots/priorities-en.png) |
| **Mentoring** | **Career compass (German UI)** |
| ![Mentoring](docs/screenshots/mentoring-en.png) | ![Career compass](docs/screenshots/compass-de.png) |

<p align="center">
  <img src="docs/screenshots/mobile-en.png" alt="Mobile view" width="280">
  <br><sub>Responsive layout on mobile</sub>
</p>

## Data storage: a deliberate choice

**The public demo has no shared database, on purpose.**
A shared database would mean that I store other people's career notes, applications and
mentoring insights. That makes me responsible for personal data under the GDPR: a privacy
policy, secure storage, deletion requests and ongoing maintenance. For a free, non-commercial
demo, keeping every visitor's data in their own browser is the safer and more honest option.
Anyone can try the app right away, without an account, and nothing they type leaves their device.

- No account, no backend, no tracking.
- Data is stored only in the visitor's own browser (`localStorage`).
- Users move their data with the JSON export and import.
- All companies, roles, people and notes in the demo are fictional.

**For personal use, you can add your own storage.**
The app is built so that a database can be connected for one person or one team.
I use a private, account-based version myself to save my own progress across devices.
Possible options:

- [Supabase](https://supabase.com): Postgres database with authentication, EU regions available
- [Firebase](https://firebase.google.com): Google's backend with Firestore and authentication
- [PocketBase](https://pocketbase.io): open source backend in a single file, self-hosted
- AI assistants such as [ChatGPT](https://chatgpt.com) or [Claude](https://claude.ai): give them
  this repository or `index.html` and ask them to connect the app to their built-in storage.
  Your data then stays in your own ChatGPT or Claude account. This is how I run my own version.

With your own database or account, you are the one who controls the data, and the GDPR duties
stay with you or your organization. Please check the terms of the service you choose.

**Need help?**
If you or your organization would like to adapt Career Garden, for example with accounts,
a team workspace or your own database, feel free to contact me on
[LinkedIn](https://www.linkedin.com/in/ecemboekenheide/).

## Tech

- One self-contained `index.html` file: HTML, CSS and vanilla JavaScript.
- No framework, no build step, no external requests.
- Works when embedded in a sandboxed iframe (for example Google Sites): confirmations use an in-page dialog, the JSON export has a copy fallback, and the app still runs when browser storage is blocked.

## Deploy

The app is a static file, so any static host works.

**Netlify (drag and drop)**
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag the folder that contains `index.html` onto the page.

**Netlify (connected to this repository)**
1. In Netlify choose **Add new site → Import an existing project** and select this repository.
2. Leave the build command empty. `netlify.toml` already sets the publish directory.

**GitHub Pages**
1. In the repository go to **Settings → Pages**.
2. Choose **Deploy from a branch**, branch `main`, folder `/ (root)`.

**Google Sites**
1. In Google Sites choose **Insert → Embed → Embed code**.
2. Paste the full content of `index.html`, then **Next → Insert**.
3. Resize the embed to full width and about 900 px height.

## Run locally

Open `index.html` in any modern browser. That's it.

## Project structure

```
.
├── index.html          # the complete app
├── netlify.toml        # Netlify settings (publish directory, security headers)
├── docs/
│   ├── screenshots/    # images used in this README
│   └── social-preview.png
├── LICENSE
└── README.md
```

## Author

**Ecem Bökenheide**, engineer working at the intersection of engineering domain knowledge and applied AI.
[LinkedIn](https://www.linkedin.com/in/ecemboekenheide/) · [GitHub](https://github.com/eboekenh)

## License

Released under the [MIT License](LICENSE).
