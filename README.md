# 🖥️ macOS Portfolio

> A developer portfolio disguised as a macOS desktop — draggable windows, a magnifying dock, a live menu bar clock, and a Finder you can actually click through to browse real projects.

Built with **React 19 + TypeScript**, animated with **GSAP**, styled with **Tailwind CSS v4**, and powered by a tiny **Zustand** state layer that treats every "app" as an OS-style window: open it, drag it, focus it, close it.

**🔗 Live demo:** _coming soon_

---

## ✨ Features

- **A real (fake) desktop** — menu bar with a live clock, a wallpaper, a magnifying dock, and a welcome screen with a variable-font hover effect on every letter.
- **Draggable, focusable windows** — every app window can be dragged anywhere on screen and automatically jumps to the front (highest `z-index`) when clicked, just like a real OS.
- **Finder-powered project browser** — projects, "About Me", and Resume are modeled as a nested folder/file tree. Clicking a folder drills in; clicking a file opens the right viewer.
- **Multiple mini-apps, one window system**
  | App | Icon | What it does |
  | --- | --- | --- |
  | **Finder** | 🗂️ | Browses the folder/file tree defined in `constants` — projects, images, text notes, links |
  | **Terminal** | 💻 | Renders a "tech stack" readout, styled like a CLI command output |
  | **Safari** | 🧭 | A blog-post feed with a fake browser chrome (search bar, nav buttons) |
  | **Resume** | 📄 | Renders `Resume.pdf` in-browser via `react-pdf`, with a one-click download |
  | **Text Viewer** | 📝 | Displays a project or bio write-up (title, image, description) |
  | **Image Viewer** | 🖼️ | Full-size image viewer, opened from a Finder item |
  | **Contact** | ✉️ | Social links + contact info card |
- **Content-as-data** — every app's content (projects, blog posts, tech stack, social links, folder structure) lives in one typed constants file, so updating the portfolio is a data edit, not a code change.
- **Responsive guardrail** — a dedicated small-screen notice explains the experience is designed for desktop/tablet, since a windowed desktop UI doesn't translate to a phone.

---

## 🧱 Tech Stack

| Layer | Tools |
| --- | --- |
| Framework | [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) |
| Build tool | [Vite 8](https://vitejs.dev/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) (CSS-first config via `@theme`/`@utility`), custom variable-weight Georama + Roboto Mono fonts |
| Animation | [GSAP](https://gsap.com/) + [`@gsap/react`](https://gsap.com/resources/React/) + GSAP `Draggable` |
| State management | [Zustand](https://zustand.docs.pmnd.rs/) + [Immer](https://immerjs.github.io/immer/) middleware |
| PDF rendering | [`react-pdf`](https://github.com/wojtekmaj/react-pdf) |
| Tooltips | [`react-tooltip`](https://react-tooltip.com/) |
| Icons | [`lucide-react`](https://lucide.dev/) |
| Dates | [`dayjs`](https://day.js.org/) |
| Linting | ESLint 10 + `typescript-eslint` |

---

## 🏗️ Architecture

### The window system

Every app (`Finder`, `Terminal`, `Safari`, `Resume`, `Text`, `Image`, `Contact`) is a plain React component wrapped by a **higher-order component**, [`WindowWrapper`](src/hoc/WindowWrapper.tsx):

```tsx
const FinderWindow = WindowWrapper(Finder, "finder");
```

`WindowWrapper` is responsible for everything an OS window needs, so individual apps stay dumb and only render their content:

- **Open/close visibility** driven by the `windows` Zustand store
- **Dragging**, via GSAP's `Draggable`, applied to the window's root element
- **Focus-to-front behavior** — pressing a window calls `focusWindow`, which bumps its `z-index` above every other window
- **Mount/open animation** — a scale + fade + slide-in tween (`gsap.fromTo`) whenever a window opens

### State — two small Zustand stores

- **[`store/window.ts`](src/store/window.ts)** — one `{ isOpen, zIndex, data }` record per window key (see `WINDOW_CONFIG` in `constants/index.ts`). Exposes `openWindow(key, data?)`, `closeWindow(key)`, and `focusWindow(key)`. The optional `data` payload is how, e.g., clicking an image in Finder tells the `Image` window *which* image to render.
- **[`store/location.ts`](src/store/location.ts)** — tracks the currently active Finder "folder" (`activeLocation`), so the sidebar and content pane both re-render off the same source of truth.

Both stores use the `immer` middleware, so reducers can mutate `state` directly instead of hand-rolling spreads.

### Content — one typed data file

[`constants/index.ts`](src/constants/index.ts) is the single source of truth for everything rendered on screen:

- `locations` — the folder tree Finder walks (`Work` → project folders → project files: `.txt` write-ups, image previews, external links, Figma links)
- `dockApps` — icons shown in the dock and which window key each one opens
- `navLinks` / `navIcons` — top menu bar shortcuts
- `blogPosts`, `techStack`, `socials`, `gallery`, `photosLinks` — content for the Safari, Terminal, Contact, and gallery views

Because the UI is entirely data-driven off this file, adding a new project, blog post, or social link is a matter of adding an object to an array — no component code required. See [Customizing content](#-customizing-content) below.

### Project structure

```
src/
├── App.tsx                 # Mounts the desktop shell + every window
├── main.tsx                 # React root
├── components/
│   ├── Navbar.tsx            # Menu bar: logo, nav links, status icons, live clock
│   ├── Welcome.tsx            # Hero text with per-letter variable-font hover
│   ├── Dock.tsx               # macOS-style dock with mouse-proximity magnification
│   ├── Home.tsx                # Draggable project folders shown on the "desktop"
│   └── WindowControls.tsx     # Red/yellow/green traffic-light window buttons
├── windows/                 # One file per "app", each wrapped by WindowWrapper
│   ├── Finder.tsx / Terminal.tsx / Safari.tsx / Resume.tsx
│   └── Text.tsx / Image.tsx / Contact.tsx
├── hoc/
│   └── WindowWrapper.tsx     # Shared drag / focus / open-close / animation logic
├── store/
│   ├── window.ts              # Open windows, z-index stacking, per-window data
│   └── location.ts            # Active Finder folder
└── constants/
    └── index.ts                # All portfolio content (projects, blog, links, tech stack)
```

Imports use `#`-prefixed path aliases (`#components`, `#windows`, `#store`, `#hoc`, `#constants`) configured in both [`vite.config.ts`](vite.config.ts) and [`tsconfig.app.json`](tsconfig.app.json), so paths stay flat no matter how deep a file lives.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20+
- npm (ships with Node)

### Installation

```bash
git clone https://github.com/dionisiusyose/mac-os-portfolio.git
cd mac-os-portfolio
npm install
```

### Development

```bash
npm run dev
```

Starts the Vite dev server with HMR — open the printed local URL in your browser.

### Production build

```bash
npm run build
```

Type-checks the project (`tsc -b`) and outputs an optimized build to `dist/`.

### Preview the production build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint over the project |

---

## 🎨 Customizing content

This portfolio is designed to be forked and re-skinned without touching component code:

1. **Projects** — edit `WORK_LOCATION.children` in [`constants/index.ts`](src/constants/index.ts). Each project is a folder with child files (`.txt` description, live link, screenshot, Figma link).
2. **About / Resume / Trash "folders"** — edit `ABOUT_LOCATION`, `RESUME_LOCATION`, `TRASH_LOCATION` the same way.
3. **Resume PDF** — drop your file at `public/files/resume.pdf`.
4. **Blog posts** — edit the `blogPosts` array (title, date, image, link).
5. **Tech stack** — edit the `techStack` array (grouped by category).
6. **Social links** — edit the `socials` array (label, icon, brand color, URL).
7. **Dock apps / nav links** — edit `dockApps` and `navLinks`; each entry maps to a `WindowKey` from `store/window.ts`.
8. **Images/icons** — add assets under `public/images` or `public/icons` and reference them by path.
9. **Personal info** — update the name in [`Navbar.tsx`](src/components/Navbar.tsx), the greeting in [`Welcome.tsx`](src/components/Welcome.tsx), and the photo/email in [`Contact.tsx`](src/windows/Contact.tsx).

---

## 👤 Author

**Dionisius Yose**
GitHub: [@dionisiusyose](https://github.com/dionisiusyose)

---

If you like this project, consider giving it a ⭐ on GitHub!
