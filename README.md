<div align="center">

# 🌷 Career Garden · Karrieregarten

**A calm, bilingual workspace for career orientation and job search.**
Collect opportunities, set priorities, keep mentoring insights and plan your next steps in one place.

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![No dependencies](https://img.shields.io/badge/dependencies-none-26715f)
![Languages](https://img.shields.io/badge/UI-EN%20%7C%20DE-7d4568)
![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-a96e27)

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

## Your data

### 1. In the demo: your browser
Everything you enter is saved in your own browser (`localStorage`). There is no account and no server.

- Use **Export JSON backup** (on the "About the demo" page) to save your data as a file.
- Use **Import JSON backup** to load it again, for example on another device or browser.
- All companies, roles, people and notes in the demo are fictional.

### 2. For personal use: connect your own storage
If you want to keep your progress in an account and use it on several devices, connect the app
to storage of your own. This is how I use Career Garden myself.

- **AI assistants such as [ChatGPT](https://chatgpt.com) or [Claude](https://claude.ai):**
  upload `index.html` or share the link to this repository and ask:
  *"Connect this app to your built-in storage so my data is saved in my account."*
  Your data then stays in your own account. This needs a version of the assistant that can build
  and run apps with saved data (for example its workspace or agent features), not only chat.
  These features change often, so check what your plan offers and give it a try.
- [Supabase](https://supabase.com): Postgres database with authentication, EU regions available
- [Firebase](https://firebase.google.com): Google's backend with Firestore and authentication
- [PocketBase](https://pocketbase.io): open source backend in a single file, self-hosted

With your own storage, you control the data, and the GDPR duties stay with you or your
organization. Please check the terms of the service you choose.

### Why the public demo has no shared database
This is a deliberate choice. A shared database would mean that I store other people's career
notes, applications and mentoring insights, and that makes me responsible for their personal
data under the GDPR. For a free, non-commercial demo, it is safer to keep each visitor's data on
their own device. Anyone can try the app right away, without signing up.

### Need help?
If you or your organization would like to adapt Career Garden, for example with accounts,
a team workspace or your own database, feel free to contact me on
[LinkedIn](https://www.linkedin.com/in/ecemboekenheide/).

## Make it your own

Career Garden is meant to be adapted for personal and noncommercial use (see [License](#license)).
Everything lives in `index.html`, so you can change it with any text editor or with an AI assistant.

**What you can change**

| What | Where in `index.html` |
| --- | --- |
| Colors | CSS variables in `:root` at the top of the `<style>` block |
| All texts in English and German | the `COPY` object |
| Demo opportunities, events and notes | the `SEED` object |
| "A thought for today" quotes | the `THOUGHTS` object |
| Storage key in the browser | `STORAGE` (change it if you run several versions side by side) |

**How to do it**
1. Fork this repository on GitHub, or download `index.html`.
2. Change what you need. You can also give the file to ChatGPT or Claude and describe your
   changes, for example: *"Add a category for public sector jobs and translate it into German."*
3. Open `index.html` in your browser to check the result.
4. Publish it: drag the folder onto [Netlify Drop](https://app.netlify.com/drop), or connect your
   fork to Netlify so every change goes live automatically (see [Deploy](#deploy)).

## Tech

- One self-contained `index.html` file: HTML, CSS and vanilla JavaScript.
- No framework, no build step, no external requests.
- Works when embedded in a sandboxed iframe (for example Google Sites): confirmations use an in-page dialog, the JSON export has a copy fallback, and the app still runs when browser storage is blocked.

## Deploy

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

Career Garden is free for personal use and other noncommercial purposes under the
[PolyForm Noncommercial License 1.0.0](LICENSE). You may use it, adapt it and share your
changes, as long as it is not for commercial purposes.

For commercial use, for example in a paid product, a paid service or a company tool, please
contact me on [LinkedIn](https://www.linkedin.com/in/ecemboekenheide/) for permission.
