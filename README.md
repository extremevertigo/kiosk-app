# AC Boise Kiosk Prototype

Touchscreen-friendly React kiosk web app for Athletic Club Boise, with admin editing, roster/schedule management, accessibility controls, and search.

## Tech Stack

- React 19 + TypeScript
- Vite 8
- styled-components
- React Router (`HashRouter` for static-host deploy compatibility)
- Zustand (local storage persistence)
- Motion (`motion/react`) for UI animation
- Three.js + react-three-fiber + drei for the desktop 3D home experience

## Key Features

- Home, Explore, Team Roster, Schedule, Search, Detail, and Admin Login pages
- Desktop background with field image + animated 3D logo on home page
- Mobile/portrait-specific header layout and controls
- Global floating controls:
  - Home button
  - Back button (non-home routes)
  - Admin shortcut
  - Accessibility button + panel
- Site-wide search across:
  - Page content
  - Team roster data
  - Schedule data
- Admin mode:
  - Double-click text to edit (WYSIWYG inline editing)
  - Single-click still navigates
  - Inline edit guards to prevent accidental navigation while editing
  - Add/remove/edit players
  - Add/remove/edit schedule matches
- Accessibility options:
  - Increase/decrease global font size
  - Reduce motion (disables UI motion effects and 3D home scene)
  - Adjust colors (inversion overlay mode)

## Local Development

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

## Build

```bash
npm run build
```

Notes:
- Vite 8 requires newer Node than `20.9.0` (`20.19+` or `22.12+` recommended).
- If your local Node is older, use Node 22 for build commands.

## Deployment (Static Hosting)

This project is configured for static hosting:
- `HashRouter` is used, so routes work without server rewrite rules.
- Vite `base` is set to `"./"` for relative asset paths.

Deploy by uploading the contents of `dist/` to your host.

## Quality Checks

```bash
npm run lint
npx tsc -b
```

## Data Persistence

The app stores editable content in browser local storage:
- Content text
- Roster
- Schedule
- Accessibility preferences
