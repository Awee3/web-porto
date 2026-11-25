# An English-language project portfolio with a field-journal design

Approved implementation plan. This file is the source of truth for the portfolio.

## Objective and audience

Give recruiters and hiring managers a one-page introduction to a recent graduate open to AI engineering, machine learning, and software engineering roles. The first screen should show who the person is, what they have built, and how to contact them. Project selection and ordering establish the emphasis for different applications.

Deliver an editable English template, a local preview, and a static build suitable for the owner's ZimaOS home server. Use explicit prompts for missing personal information and achievements.

## MVP content and layout

1. **Introduction.** Show a name, a short introduction, and a prominent contact link. Reuse one contact value throughout the page.
2. **Projects.** Show an ordered editorial list with a title, a short description of what each project does, and the author's contribution. Accept any number of labeled links and optional screenshots with alt text and captions. Repositories, demos, videos, notebooks, and reports can all use ordinary links. Screenshots open at full size. Omit empty fields.
3. **Background.** Support a short bio, skills, education, and optional experience. Omit sections that have no content.
4. **Contact.** Provide a direct way to start a conversation. Keep all personal content, contact details, and project ordering in one editable file.

## Art direction and interaction

Use a woodland field-journal aesthetic with one original botanical illustration in the margin. Keep headings recognizable to recruiters. Use warm paper `#F7F3E8`, dark ink `#242820`, forest green `#28543C`, and muted brown rules. Self-host Crimson Text for titles and Source Sans 3 for body text and links. Start body copy at 18 px.

Center the desktop layout in a reading column around 960 px wide. Put project titles in the left column and descriptions, evidence, and optional images in the right. Stack these in reading order on mobile. Keep the first project title visible on a 360 × 740 screen. Use underlined links, visible keyboard focus, ordinary scrolling, and native image and link navigation. The MVP requires no browser JavaScript or animation.

## Stack, architecture, and editing

Use Eleventy with one Nunjucks page template and plain CSS. Render complete HTML at build time. A local build after each content change is the trade-off for keeping one editable data source and a small deployment. The preview should rebuild on save.

| Location | Responsibility |
| --- | --- |
| `src/_data/portfolio.json` | Editable profile, ordered projects, links, image paths, alt text, background, and contact |
| `src/index.njk` | Introduction, repeated project entry, background, and contact |
| `src/assets/` | Stylesheet, local fonts, illustration, and project media |
| `_site/` | Generated files for deployment |

To add a project, duplicate an entry, change its copy and evidence, and preview it. A build check should identify malformed entries and missing local images by project name.

## Delivery milestones

1. Record the approved plan before implementation.
2. Build the local template and editing guide. Exercise both a text-only and a media-rich project.
3. Review the typography, spacing, evidence, and contact path with one real project when the owner supplies content.
4. Preview over the home network by serving the generated folder with a static NGINX container on an available ZimaOS LAN port. Retain the previous build for rollback.
5. Choose the public domain and HTTPS access method when the owner is ready to share the site outside the home network.

## Acceptance and optional enhancements

- One content file controls all routine edits. Zero-link, video-only, and multi-link projects with multiple screenshots each render cleanly.
- A recruiter can reach the configured contact method from the introduction. The site remains complete when optional experience is empty.
- Keyboard navigation follows reading order. Focus is visible, normal text contrast meets 4.5:1, and informative images have alt text. The layout works at 320 px and at 200% zoom.
- Deliver English markup, a descriptive title and search description, local fonts, image dimensions, and lazy loading for project screenshots.
- Reproduce the build from the guide. Verify the same output from a second device on the home network when server access is available. Replace all bracketed prompts and verify actual destinations before public release.
- Add a résumé or external case study as a labeled link when available. Dedicated case-study pages are a future option if a project needs a longer explanation.
