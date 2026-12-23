<div align="center">

# 🌷 Career Garden · Karrieregarten

**A calm, bilingual workspace for career orientation and job search.**
Collect opportunities, set priorities, keep mentoring insights and plan your next steps in one place.

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![No runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-none-26715f)
[![Tests](https://github.com/eboekenh/career-garden/actions/workflows/tests.yml/badge.svg)](https://github.com/eboekenh/career-garden/actions/workflows/tests.yml)
![Languages](https://img.shields.io/badge/UI-EN%20%7C%20DE-7d4568)
![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-a96e27)

**▶ Live demo:** [eboekenh.github.io/career-garden](https://eboekenh.github.io/career-garden/) · [Netlify mirror](https://karrieregarten.netlify.app)

![Career Garden overview](docs/screenshots/overview-en.png)

</div>

## Why I built it

Many professionals keep career information in too many places: saved job ads in bookmarks, notes in documents, mentoring feedback in chats and events in a calendar. That makes it hard to compare options and to see what to do next.

Career Garden brings these pieces together. It treats job search as a process of exploration and decision making, not only as a list of applications.

## Features

| Area | What you can do |
| --- | --- |
| **Opportunities** | Add, edit and delete roles. Search, filter by category and status, sort by fit score. Rename, add or delete categories so they fit your own field. |
| **Priorities** | Build a shortlist and reorder it by importance. |
| **Mentoring** | Keep one entry per conversation, by date: topics to discuss, key insights and next actions. A filled-in example comes first, new conversations are added below with empty cards. Notes save while you type. |
| **Events** | Add, edit and delete career events and learning activities, sorted by date. Archive past ones and restore them when needed. |
| **Career compass** | Write down role themes, strengths, working conditions and boundaries. Every text is editable. |
| **Backup** | Export workspace data as JSON; restoring a backup replaces the current workspace, not merges it. |
| **Languages** | Switch between English and German at any time. |

## Product behavior and documentation

The overview counts **active opportunities** in preparation, applied, interview or offer status. This is a pipeline count, not the number of submitted applications.

- [Product scope, user stories, acceptance criteria and backlog](docs/PRODUCT.md)
- [Data model, backup and release procedure](docs/DATA_AND_RELEASE.md)
- [Test plan and evidence checklist](docs/TEST_PLAN.md)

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

### 1. Use it for yourself: no login needed
You can use Career Garden for your own job search right away. Open the live demo, delete the
example entries and add your own.

- The public demo stores workspace entries in your browser (`localStorage`); there is no account or application backend. Entries are not sent to this repository or the creator by the app. Browser access and hosting-provider requests are separate considerations.
- Data persists in the same browser profile and site origin when storage is available. GitHub Pages and Netlify use separate origins and do **not** automatically sync; other browsers and devices also have separate workspaces.
- Clearing site data, closing a private session, or blocked storage can cause loss of local changes. Keep regular backups.

**Back up and restore safely**

1. Open **About the demo** on the source site and choose **Export JSON backup**. Download the file or copy the JSON into a safe file.
2. Before importing into a different site, browser or device, export its current workspace too if it contains anything you want to keep.
3. Choose **Import JSON backup**, select the desired file and read the confirmation. Confirming replaces the current workspace (opportunities, priorities, mentoring conversations, events, compass text and thought index); it does not merge entries. Cancel to leave it unchanged. Invalid files are rejected; supported records are normalized on import.
4. Check the restored entries before discarding either backup.

JSON backups are unencrypted and may contain private career or mentoring notes. Store them securely; do not commit them to GitHub or share them publicly. Resetting the demo also replaces the current workspace.
- All companies, roles, people and notes in the demo are synthetic data.

### 2. Optional adaptation: an account that syncs across devices (not part of this demo)
A login is only needed if you want your data in an online account and on several devices without
moving a backup file. For that, connect the app to storage of your own and add a sign-in.
The public GitHub Pages and Netlify demos do not provide this functionality. An adapted version requires a separate implementation and its own privacy and security checks.

- **AI assistants such as [ChatGPT](https://chatgpt.com) or [Claude](https://claude.ai):**
  upload `index.html` or share the link to this repository and ask:
  *"Connect this app to your built-in storage so my data is saved in my account."*
  Verify where and how the adapted app stores data before entering personal information. This needs a version of the assistant that can build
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

### Feedback
Career Garden is a non-commercial demo. Feedback and questions are welcome on
[LinkedIn](https://www.linkedin.com/in/ecemboekenheide/).

Recent change from user feedback: a user from another career field asked for categories that fit
their profession. While filling in an opportunity, users can now pick **＋ Add new category…** at the
end of the category list, or use **✎ Edit categories** below the field to rename or delete categories.

## Make it your own

Career Garden is meant to be adapted. Everything lives in `index.html`, so you can change it with any text editor or with an AI assistant.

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
- End-to-end and accessibility tests with [Playwright](https://playwright.dev), run on every push with GitHub Actions. Node.js is only needed for the tests, not for the app.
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

## Tests

The tests open the app in a real browser and use it like a visitor: they add, edit and delete
opportunities and events, manage custom categories, archive events, add dated mentoring conversations, switch languages, reorder priorities, export and import backups and
check the layout on mobile, tablet and desktop. Each test starts with a fresh browser profile,
so it always begins with the synthetic demo data.

```bash
npm install
npx playwright install chromium
npm test
```

They also cover every fix from a pre-launch audit: editing in both languages, safe handling of
imported backups, notifications that stay clear of hosting badges, notes that save while you
type, form input that survives a language switch, live search, keyboard focus in dialogs and an
automated accessibility check ([axe-core](https://github.com/dequelabs/axe-core), WCAG 2 A/AA)
on the main pages.

## Project structure

```
.
├── index.html          # the complete app
├── netlify.toml        # Netlify settings (publish directory, security headers)
├── tests/
│   └── app.spec.js     # end-to-end tests (Playwright)
├── playwright.config.js
├── package.json        # test tooling only
├── .github/workflows/
│   └── tests.yml       # runs the tests on every push
├── docs/
│   ├── PRODUCT.md
│   ├── DATA_AND_RELEASE.md
│   ├── TEST_PLAN.md
│   ├── screenshots/    # images used in this README
│   └── social-preview.png
├── LICENSE
└── README.md
```

## Author

**Ecem Bökenheide**, engineer working at the intersection of engineering domain knowledge and applied AI.
[LinkedIn](https://www.linkedin.com/in/ecemboekenheide/) · [GitHub](https://github.com/eboekenh)

## License

Free for personal use. Commercial use requires permission.
[PolyForm Noncommercial License 1.0.0](LICENSE)
