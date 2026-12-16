# Share Endpoints

Share Endpoints is a web app for the Shabakaty Share API. It uses every working anonymous endpoint: browse categories, Trending, Popular, custom lists, sliders, top uploaders, user stats, post details, comments, file QR codes, and the auth config and report types.

The app has a plain-link download button on the watch page. The UI brand still reads "Shaba".

## Run

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the URL that Vite prints (default <http://localhost:5173>).

Set `VITE_API_BASE` to point the app at another API base. The default is `https://shapi.shabakaty.cc/`.

## Build

```bash
npm run build
```

The output goes to `dist/`.

## What it does

- **Home** — Trending, Popular, and Best of the year tabs.
- **Categories** — featured categories and all root categories; child category chips. Each category page shows Trending and Popular tabs plus its custom lists and sliders.
- **Watch** — post details, file list, plain-link download with 409 retry spacing, original upload name, per-file QR code, comments with load-more, and a link to the uploader.
- **Uploaders** — top uploaders list. Each uploader links to a user page with stats.
- **Info** — auth config and report types.

## Files

| Path | Purpose |
| --- | --- |
| `src/App.tsx` | Router and all pages |
| `src/api.ts` | API client, including the 409 retry for downloads |
| `src/types.ts` | API response types |
| `src/format.ts` | Formatting helpers |
| `src/router.tsx` | History router |
| `src/styles.css` | Styles |
| `docs/share-api-endpoints.md` | API endpoint notes and which routes the app uses |

## Notes and limits

- Client-side only: the app calls the API from the browser.
- Some user profile images on `nc.shabakaty.com` are blocked by the browser, so avatars show initials.
- Featured categories without an image show "No image".
