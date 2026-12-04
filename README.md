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

## Privacy by design

- No account, no backend, no tracking.
- All data is stored only in the visitor's own browser (`localStorage`).
- Nothing is sent to a server. Users move their data with the JSON export and import.
- All companies, roles, people and notes in the demo are fictional.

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
GitHub: [@eboekenh](https://github.com/eboekenh)

## License

Released under the [MIT License](LICENSE).
