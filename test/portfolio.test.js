import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { preparePortfolio } from "../lib/portfolio.js";

const run = promisify(execFile);
const root = fileURLToPath(new URL("../", import.meta.url));
const tinyPng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jrysAAAAASUVORK5CYII=",
  "base64",
);

test("the real page builds with text, video, local files, and captioned screenshots", async (t) => {
  const temp = resolve(tmpdir());
  const fixture = await mkdtemp(join(temp, "journal-test-"));
  t.after(async () => {
    assert.equal(dirname(fixture), temp);
    assert.ok(basename(fixture).startsWith("journal-test-"));
    await rm(fixture, { recursive: true, force: true });
  });
  const src = join(fixture, "src");
  const media = join(src, "assets", "projects");
  const data = join(src, "_data", "portfolio.json");
  await mkdir(media, { recursive: true });
  await mkdir(dirname(data));
  await copyFile(join(root, "src", "index.njk"), join(src, "index.njk"));
  await writeFile(join(media, "screen one.png"), tinyPng);
  await writeFile(join(media, "screen-two.png"), tinyPng);
  await writeFile(join(media, "notes.txt"), "Example notes");
  const portfolio = {
    name: "A & B",
    contact: "person@example.com",
    projects: [
      { title: "Text only" },
      { title: "Video only", links: [{ label: "Watch the walkthrough", url: "https://example.org/watch" }] },
      {
        title: "Several artifacts",
        links: [
          { label: "Technical notes", url: "assets/projects/notes.txt" },
          { label: "Repository", url: "https://example.org/source" },
        ],
        screenshots: [
          { src: "assets/projects/screen one.png", alt: "First view", caption: "An example caption" },
          { src: "assets/projects/screen-two.png", alt: "Second view" },
        ],
      },
    ],
  };
  const build = async () => {
    await writeFile(data, "\uFEFF" + JSON.stringify(portfolio));
    await run(process.execPath, [
      join(root, "node_modules", "@11ty", "eleventy", "cmd.cjs"),
      "--config=" + join(root, "eleventy.config.js"),
    ], { cwd: fixture });
    return readFile(join(fixture, "_site", "index.html"), "utf8");
  };

  const html = await build();
  assert.match(html, /<html lang="en">/);
  assert.match(html, /A &amp; B/);
  assert.match(html, /Text only[\s\S]*Video only[\s\S]*Several artifacts/);
  assert.equal((html.match(/class="evidence-links"/g) || []).length, 2);
  assert.equal((html.match(/href="mailto:person@example.com"/g) || []).length, 2);
  assert.match(html, /href="https:\/\/example.org\/watch">Watch the walkthrough/);
  assert.match(html, /href="assets\/projects\/notes.txt">Technical notes/);
  assert.match(html, /src="assets\/projects\/screen%20one.png" width="1" height="1" alt="First view" loading="lazy"/);
  assert.match(html, /href="assets\/projects\/screen-two.png"/);
  assert.match(html, /<figcaption>An example caption<\/figcaption>/);
  assert.doesNotMatch(html, /id="background"|<script/);

  portfolio.projects = [];
  portfolio.background = { skills: ["  Python  "], education: ["[Degree]"], experience: [] };
  portfolio.contact = "";
  const edited = await build();
  assert.match(edited, /Technical skills[\s\S]*<li>Python<\/li>/);
  assert.match(edited, /Education[\s\S]*<li>\[Degree\]<\/li>/);
  assert.doesNotMatch(edited, /id="projects"|#projects"|id="contact"|#contact"|>Experience<|Several artifacts/);
});

test("content errors identify the project, field, and missing asset", async () => {
  const fromEntry = (entry) => preparePortfolio({ name: "Test", projects: [entry] }, root);
  await assert.rejects(fromEntry({}), /Project 1 title/);
  await assert.rejects(fromEntry({ title: "Journal", links: {} }), /Journal links must be a list/);
  await assert.rejects(fromEntry({ title: "Journal", screenshots: [{ alt: "" }] }), /Journal screenshot 1 alt text/);
  await assert.rejects(fromEntry({
    title: "Journal", screenshots: [{ src: "assets/projects/missing.png", alt: "View" }],
  }), /Journal screenshot 1 could not open "assets\/projects\/missing.png"/);
  await assert.rejects(fromEntry({
    title: "Journal", links: [{ label: "Notes", url: "assets/projects/../outside.txt" }],
  }), /Journal link "Notes" points outside/);
  const profile = await preparePortfolio({ name: "Test", contact: "https://example.org/profile" }, root);
  assert.equal(profile.contact.url, "https://example.org/profile");
});
