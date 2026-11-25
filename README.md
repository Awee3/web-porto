# Field journal portfolio

An English-language portfolio template built with Eleventy. All personal content lives in `src/_data/portfolio.json`. The site serves plain HTML, CSS, local fonts, and images.

## Preview on your computer

Install Node.js 20 or newer. Run these commands from the project folder.

```sh
npm ci
npm run dev
```

Open the local address printed by Eleventy. Changes to the content, layout, and styles rebuild as you work. Press Ctrl+C to end the preview.

## Personalize the page

- Replace `name` and `intro`. Your name appears in the browser title and your introduction supplies the search description.
- Set `contact` to your email address or an HTTPS profile URL. Both contact links use this value. The starter address `you@example.com` is a template placeholder. Clearing it hides the contact links and section.
- Add a short bio under `background`. Skills, education, and experience each take an array of text entries. An empty array hides that group.
- Under `projects`, duplicate an entry and change its text. The array order is the display order. Only the title is required. Replace all bracketed prompts before sharing the site.

### Attach project evidence

Each link takes a label and a destination. Use any label that helps someone decide what to open. Point to an HTTP(S) URL or put a shareable file in `src/assets/projects/` and reference it from `assets/projects/`. This works for reports, notebooks, video files, or other downloads. Everything under `src/assets/` is copied to the website.

Each inline screenshot takes a local path, descriptive alt text, and an optional caption. Image dimensions are read during the build. The preview links to the full image. Resize large originals for the web before adding them.

The following example shows the shape of one entry. Supply your own links and image file before using the example.

```json
{
  "title": "[Project title]",
  "summary": "[What the project does and who it serves.]",
  "contribution": "[What you built or decided.]",
  "links": [
    { "label": "Source code", "url": "https://example.org/repo" },
    { "label": "Watch the demo", "url": "https://example.org/video" }
  ],
  "screenshots": [
    {
      "src": "assets/projects/results.webp",
      "alt": "[Describe what the screenshot shows.]",
      "caption": "[What the reader should notice.]"
    }
  ]
}
```

Use `[]` for either evidence list when you have nothing to attach. Save JSON as UTF-8. The build reports the project and field when an entry is malformed or a local file is missing.

## Build and verify

```sh
npm test
npm run build
```

The generated site is in `_site/`. Only generated files go on the web server. For a new release, build to a **fresh directory** so assets retired from an earlier version are left behind. For example, `npm run build -- --output=_releases/001` writes a separate release beside the preview directory. Choose a new folder name for each release. Copy that release folder and keep the previous one for rollback.

## Preview on ZimaOS

1. Copy a release folder and `compose.yaml` to your server. The folder you serve must directly contain `index.html` and `assets/`.
2. In the directory next to `compose.yaml`, set `PORTFOLIO_LAN_IP` in a Compose `.env` file to your server's LAN address. Set `PORTFOLIO_SITE_DIR` to the absolute path of the release on ZimaOS. With the defaults, Compose serves a neighboring `_site/` folder on loopback.
3. From that directory run `docker compose config` to inspect the resolved port and folder, then `docker compose up -d`. If using ZimaOS's custom-app importer, enter the resolved LAN address, port, and absolute bind-mount path from the rendered Compose configuration. The mount is read-only.
4. From a second device on the same network, open `http://YOUR-LAN-IP:8088/`. Check a screenshot, a project link, and both contact links. If port 8088 is occupied, change the host port in Compose.
5. To update or roll back, point `PORTFOLIO_SITE_DIR` at the desired release and run `docker compose up -d` again. Public HTTPS and a domain are a separate launch milestone in [the approved plan](PLAN.md).

## Visual assets

Crimson Text and Source Sans 3 are served locally. Their license notices are in `src/assets/fonts/`.

The decorative [oak illustration](src/assets/art/oak.webp) was made with built-in ImageGen and compressed to WebP. Its generation prompt was “Draw one oak twig bearing five lobed leaves and two acorns as a small, original woodland field-journal engraving. Let it rise diagonally from lower left to upper right, with a slight bend, some leaves turned edge-on, and generous clear space around the silhouette. Fine dark olive-brown pen strokes and sparse hatching on transparent ground. Naturalist’s marginal sketch, legible at 230 pixels, no words, labels, frame, shadows, or other objects.”
