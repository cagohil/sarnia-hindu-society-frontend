# Sarnia Hindu Society — Frontend

React 19 + Vite, Bootstrap 5 (react-bootstrap), React Router 7.

## Requirements
- Node.js 22 or newer

## Commands
| Command | What it does |
| --- | --- |
| `npm install` | install dependencies |
| `npm run dev` | start the dev server on http://localhost:3000 (hot reload) |
| `npm run build` | production build into `build/` |
| `npm run preview` | serve the production build locally |

## API URL
The app talks to `https://sarnia.vercel.app` by default (see `src/config.js`).
To use a local backend, create `.env.local` with:

```
VITE_API_URL=http://localhost:8000
```

## Website management
Admins sign in at `/login` and manage content under `/manage` (home: `/manage/dashboard`):
events (with card designs and festival images), photo albums, board members, resource links,
mandir schedule, Connect-form queries, users & access, and activity logs.
The public pages only display content; all editing happens in the dashboard.

## Styling
- `src/index.css`, `src/App.css` — original site styles
- `src/theme.css` — rounded corners, shadows and Bootstrap 5 tweaks
- `src/styles/` — event cards, login page, gallery/board/schedule pages
- `src/admin/admin.css` — dashboard
