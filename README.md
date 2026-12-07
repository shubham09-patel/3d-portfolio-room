# Shubham Patel — 3D Roblox-Style Portfolio Bedroom (macOS Glass Edition)

An interactive **3D Roblox-style bedroom & 3-locker cupboard portfolio** built with **Three.js**, **Vite**, **Vanilla ES Modules**, and a **frosted-acrylic macOS Glass UI**. Instead of scrolling a static webpage, visitors enter a sunlit 3D room, walk a blocky Roblox-style avatar around, open 3D lockers for **Skills**, **About Me**, and **Projects**, sleep on the bed, sit at the gaming chair, and run commands on the dual-monitor terminal.

---

## Features

- **3-Locker 3D Portfolio Cupboard**:
  - **Skills Locker (Left)**: 6 spinning glowing skill cubes across 3 shelves (`Frontend`, `Backend`, `DevOps`, `Databases`, `Mobile`, `CS Basics`).
  - **About Me Locker (Center)**: Interactive `ABOUT ME` bio & avatar customizer box, golden `Shubham_Patel_Resume.pdf` clipboard (with `.txt` download & Print/PDF), and `Contact` mailbox.
  - **Projects Locker (Right)**: 7 clickable project cartridges organized across 3 category shelves (`SwiftUI macOS & iOS`, `Web & Full-Stack`, `AI & NLP` — featuring InspoBox, DayLedger, SwiftBite, macOS Inspired Portfolio, Questify, MCQ Generator, and AI Recruiter Voice Agent), each opening full highlights, tech stack, **Live Demo / Video Demo**, and **GitHub Repository** links.
- **Interactive Roblox-Style R6 Avatar + BloxByte Cube Pet**:
  - Walk by clicking anywhere on the floor/rug, using **`WASD` / Arrow keys**, or using the on-screen **D-Pad**.
  - Press **`Space`** to jump, use Quick Emotes (`Wave`, `Jump`, `Dance`), and see a **3D-tracked speech bubble** follow the avatar's head.
  - Customize the avatar's brick outfit live (`Classic Blox`, `Neon Dev`, `Studio Mint`, `Coral Brick`).
- **`E` Key Proximity Interactions & Room Props**:
  - Near the **Cupboard** → press **`E`** to open/close all 3 lockers.
  - Near the **Dual Monitors** → press **`E`** (or click) to open the **ShubhamOS Interactive Terminal**.
  - Near the **Table / Gaming Chair** → press **`E`** (or click) to **sit down** at the desk and type.
  - Near the **Roblox Bed** → press **`E`** (or click) to **lie down and sleep** (`Zzz...`).
  - Click the **Nightstand Lamp** or **Window** (or top navbar button) to switch between **☀️ Light Glass** and **🌙 Dark Glass (Neon Night)**.
- **macOS Frosted Glass UI & Accessibility**:
  - Top bar with compact brand badge, **3 locker focus buttons** (`Skills`, `About Me`, `Projects`), `Cupboard: Open/Closed`, and `Light/Dark Glass` toggle.
  - Collapsible **Room Quests** progress tracker (`0/4`) and bottom **macOS Control Dock**.
  - Native HTML `<dialog closedby="any">` modals with macOS traffic lights, `‹ Prev` / `Next ›` file stepping, `@starting-style` top-layer transitions, cross-browser fallbacks, `prefers-reduced-motion` support, and a `Pause Motion` toggle following **Modern Web Guidance**.

---

## Folder & File Structure

Every file has one clear responsibility and beginner-friendly comments inside:

```text
3dProject/
├── index.html                      # Semantic HTML entry point, HUD containers, and native <dialog>
├── package.json                    # Dependencies (three, vite) and npm scripts (dev, build, preview)
├── .gitignore                      # Ignores node_modules/, dist/, .env, and .DS_Store
├── README.md                       # Complete architecture & step-by-step build documentation
└── src/
    ├── main.js                     # App entry: wires together Scene, DialogManager, and HUD
    ├── data/
    │   └── portfolioData.js        # Single source of truth for Profile, 7 Projects, 6 Skills, Resume, Contact
    ├── styles/
    │   ├── main.css                # CSS entry importing tokens, hud, and dialog stylesheets
    │   ├── tokens.css              # Light & Dark macOS glass CSS variables, base resets, focus rings
    │   ├── hud.css                 # Top navbar, 3 locker buttons, Quests card, D-pad, dock, speech bubble
    │   └── dialog.css              # Native <dialog> top-layer animations, traffic lights, cards, forms
    ├── three/
    │   ├── textures.js             # Procedural HTML5 Canvas textures (Roblox studs, wood, rug, screens, CV)
    │   ├── avatar.js               # Blocky R6 Roblox character + floating pet & stand/walk/sit/sleep poses
    │   ├── roomArchitecture.js     # Bedroom floor, studded walls, RGB strips, rug, window, About Me board
    │   ├── furniture.js            # Bed, nightstand lamp, desk table, dual monitors, coffee mug, chair, mailbox
    │   ├── cupboardLockers.js      # 3-locker cupboard (Skills, About Me, Projects) + 3 hinged locker doors
    │   └── bedroomScene.js         # 3D Scene coordinator: lighting, raycasting, walking physics, render loop
    └── ui/
        ├── modalTransitions.js     # Modern Web Guidance <dialog> exit animation & Safari closedby fallback
        ├── modalTemplates.js       # Pure HTML builders for Project, Skills, Resume, About, Terminal, Contact
        ├── dialogManager.js        # Opens/closes modals, Prev/Next file stepping, and form/chat handlers
        └── hudController.js        # Manages navbar state, Quests tracker, quick-pick bar, D-pad & prompts
```

---

## How We Built This Project (Start to End)

If you are learning 3D web development or want to recreate a project like this from an empty folder, here is the exact order in which we built and evolved it:

### Step 1 — Project Setup & First Dependencies Installed
We started in an empty folder (`3dProject/`) and created `package.json` with **only two dependencies**:
1. **`three`** (`^0.172.0`): The 3D WebGL engine used to render the bedroom, cupboard, lights, shadows, OrbitControls, and raycasting.
2. **`vite`** (`^6.2.0`, devDependency): Ultra-fast dev server with Hot Module Replacement (HMR) and production bundler.

Installed via:
```sh
npm install
```

### Step 2 — Portfolio Data Model First (`src/data/portfolioData.js`)
Before building 3D meshes, we structured all real resume data (`PROFILE`, `PROJECTS`, `SKILLS`, `RESUME`, `CONTACT`) in one plain JavaScript module. That way, every 3D shelf item and every modal pulls from the exact same data.

### Step 3 — Procedural Canvas Textures (`src/three/textures.js`)
Instead of downloading heavy PNG image files, we wrote small HTML5 2D `<canvas>` generators:
- `createStudTexture()` draws classic circular Roblox plastic studs with highlight bevels.
- `createWoodTexture()` & `createRugTexture()` draw floor planks and the checkerboard rug.
- `createLabelTexture()`, `createMonitorTexture()`, and `createResumePageTexture()` draw crisp text signs for locker plaques, project spines, dual monitors, and the resume clipboard.

### Step 4 — Blocky Roblox R6 Avatar (`src/three/avatar.js`)
We built the character out of hierarchical `THREE.Group` joints (`leftLegPivot`, `rightLegPivot`, `leftArmPivot`, `rightArmPivot`, `headGroup`) so limbs swing naturally from hips and shoulders during `walk`, `jump`, `wave`, `dance`, `sit`, and `sleep` poses, plus added the floating `BloxByte` cube pet.

### Step 5 — 3D Bedroom, Furniture & 3-Locker Cupboard (`src/three/`)
We assembled the 3D space in focused modules:
1. `roomArchitecture.js` sets up the maple floor, cutaway studded walls, RGB LED strips, sky window with drifting pixel clouds, and `ABOUT_ME.txt` wall board.
2. `cupboardLockers.js` builds the centerpiece 3-locker cupboard (`SKILLS`, `ABOUT ME`, `PROJECTS`) with 3 hinged doors, interior shelves, invisible slot hitboxes for effortless clicking, and spinning skill cubes.
3. `furniture.js` builds the interactive Bed, Lamp, Table, Monitors, Coffee Mug (with rising steam cubes), Gaming Chair, and Contact Mailbox.
4. `bedroomScene.js` ties them together with `Raycaster` hover/click detection, click-to-walk floor targeting, furniture collision clamping, `[E]` proximity triggers, confetti bursts, and the `requestAnimationFrame` render loop.

### Step 6 — Accessible macOS Glass UI & Modals (`index.html`, `src/styles/`, `src/ui/`)
We layered a frosted-glass macOS HUD over the full-screen `<canvas>`:
- Split CSS cleanly into `tokens.css` (Light/Dark Glass variables), `hud.css`, and `dialog.css`.
- Built modal windows on native `<dialog closedby="any">` in `dialogManager.js`, `modalTemplates.js`, and `modalTransitions.js` so keyboard navigation (`Tab`, `Esc`), focus return, scroll containment, and reduced-motion preferences work properly out of the box.
- Added `hudController.js` to sync the 3 top locker buttons (`Skills`, `About Me`, `Projects`), bottom control dock, Room Quests tracker, Quick Emotes, and `E` prompt.

### Step 7 — Wiring & Final Polish (`src/main.js`)
Connected the HUD, Dialog Manager, and 3D Scene callbacks in `src/main.js`, tuned camera framing so all shelves stay unobstructed between the top navbar and bottom dock, and verified with `npm run build` and live browser testing.

---

## Controls Guide

| Action | How to Trigger |
| :--- | :--- |
| **Walk Avatar** | Click anywhere on the bedroom floor/rug, press **`WASD`** / **Arrow keys**, or use the **Walk Avatar** D-Pad |
| **Jump / Emote** | Press **`Space`** or click **Wave / Jump / Dance** at the bottom-left |
| **Open a Locker** | Click **`Skills`**, **`About Me`**, or **`Projects`** in the top bar (or click any door in 3D) |
| **Inspect Files** | Click any 3D cube/cartridge/clipboard inside an open locker (or use the quick-pick bar below it) |
| **Sleep on Bed** | Walk near the Bed and press **`E`** (or click the Bed); press **`E`** or `WASD` to wake up |
| **Sit at Table** | Walk near the Chair/Table and press **`E`** (or click the Chair/Table); press **`E`** or `WASD` to stand |
| **Use Monitors** | Walk near the Monitors and press **`E`** (or click the Monitors) to open **ShubhamOS Terminal** |
| **Toggle Theme** | Click **`☀️ Light Glass / 🌙 Dark Glass`**, the **Nightstand Lamp**, or the **Window** |

---

## Run Locally & Deploy

### Local Development
```sh
# 1. Install dependencies
npm install

# 2. Start local Vite dev server
npm run dev

# 3. Build production bundle (outputs to dist/)
npm run build
```

### Deploy to Vercel or Render
Because this is a pure static Vite + Three.js frontend, both platforms host it for free:
- **Vercel**: Run `npx vercel --prod` (auto-detects Vite: Build Command `npm run build`, Output Directory `dist`).
- **Render**: Create a **Static Site** connected to your GitHub repo with Build Command `npm install && npm run build` and Publish Directory `dist`.

---

## Customizing for Your Own Portfolio
Open `src/data/portfolioData.js` and edit `PROFILE`, `PROJECTS`, `SKILLS`, `RESUME`, and `CONTACT`. All 3D cupboard spine labels, skill cubes, resume text downloads, and modal cards update automatically.
