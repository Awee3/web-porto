import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const portfolio = fileURLToPath(new URL("../", import.meta.url));
const eleventy = join(portfolio, "node_modules/@11ty/eleventy/cmd.cjs");
const caseStudy = "/projects/regularag/";

function buildSite(t, cwd = portfolio) {
  const output = mkdtempSync(join(tmpdir(), "portfolio-site-"));
  t.after(() => rmSync(output, { recursive: true, force: true }));
  execFileSync(process.execPath, [eleventy, `--output=${output}`], { cwd });
  return (route) => readFileSync(join(output, `.${route}index.html`), "utf8");
}

test("a visitor can open the RegulaRAG case study from the homepage and by its shareable URL", (t) => {
  const pageAt = buildSite(t);
  const home = pageAt("/");
  const href = home.match(/<a\b[^>]*href="([^"]+)"[^>]*aria-label="RegulaRAG Indonesia case study"[^>]*>/)?.[1];

  assert.equal(href, caseStudy);
  assert.match(pageAt(href), /<h1[^>]*>RegulaRAG Indonesia<\/h1>/);
  assert.match(pageAt(caseStudy), /<title>RegulaRAG Indonesia .*<\/title>/);
});

test("a reviewer who opens the case study directly can read the engineering evidence in the HTML", (t) => {
  const study = buildSite(t)(caseStudy);

  for (const heading of ["Problem and audience", "What I built", "Engineering decision", "Verification"]) {
    assert.ok(study.includes(`<h2>${heading}</h2>`), `Missing section: ${heading}`);
  }
  assert.match(study, /a question about breach notification returned Article 46 on PDF page 19/);
  assert.match(study, /50 questions across five retrieval configurations/);
  assert.match(study, /Human review of answer quality is still pending/);
  assert.match(study, /href="https:\/\/github\.com\/Awee3\/regulaRAG\/blob\/main\/docs\/portfolio\/report\.md"/);
  assert.doesNotMatch(study, /noindex|<script\b/i);
});

test("a visitor can open Webcam Poker from its card and read its engineering evidence", (t) => {
  const pageAt = buildSite(t);
  const href = pageAt("/").match(/<a\b[^>]*href="([^"]+)"[^>]*aria-label="Webcam Poker case study"[^>]*>/)?.[1];

  assert.equal(href, "/projects/webcam-poker/");
  const study = pageAt(href);
  assert.match(study, /<h1>Webcam Poker<\/h1>/);
  for (const heading of ["Problem and audience", "What I built", "Engineering decision", "Verification"]) {
    assert.ok(study.includes(`<h2>${heading}</h2>`), `Missing section: ${heading}`);
  }
  assert.match(study, /href="https:\/\/github\.com\/Awee3\/video-image-processing"/);
});

test("the collection opens the fraud detection case study directly and shows recorded evidence", (t) => {
  const pageAt = buildSite(t);
  const cards = [...pageAt("/").matchAll(/<a\b[^>]*href="([^"]+)"[^>]*aria-label="[^"]+ case study"[^>]*>/g)];
  assert.deepEqual(cards.map((card) => card[1]), [
    "/projects/regularag/",
    "/projects/webcam-poker/",
    "/projects/credit-card-fraud-detection/",
  ]);

  const study = pageAt(cards[2][1]);
  assert.match(study, /<h1>Credit Card Fraud Detection MLOps<\/h1>/);
  for (const heading of ["Problem and audience", "What I built", "Engineering decision", "Verification"]) {
    assert.ok(study.includes(`<h2>${heading}</h2>`), `Missing section: ${heading}`);
  }
  assert.match(study, /960 prediction requests/);
  assert.match(study, /href="https:\/\/github\.com\/Awee3\/fraud_deploy"/);
});

test("the project collection offers named navigation controls and keeps the case-study links in the HTML", (t) => {
  const home = buildSite(t)("/");
  for (const name of ["Previous project", "Next project"]) {
    assert.match(home, new RegExp(`<button\\b[^>]*aria-label="${name}"`));
  }
  assert.equal([...home.matchAll(/<a\b[^>]*aria-label="[^"]+ case study"/g)].length, 3);
});

test("the homepage serves compact previews and each case study serves its larger evidence image", (t) => {
  const pageAt = buildSite(t);
  const home = pageAt("/");
  const previews = [...home.matchAll(/<img src="([^"]+)"[^>]+width="(\d+)"/g)];
  assert.deepEqual(previews.map((image) => image[1]), [
    "/assets/regularag-preview.webp",
    "/assets/webcam-poker-preview.webp",
    "/assets/fraud-reload-preview.webp",
  ]);
  assert.ok(previews.every((image) => Number(image[2]) <= 512));

  for (const route of [caseStudy, "/projects/webcam-poker/", "/projects/credit-card-fraud-detection/"]) {
    const evidence = pageAt(route).match(/<figure>\s*<img src="([^"]+)"[^>]+width="(\d+)"/);
    assert.ok(evidence, `Missing evidence image on ${route}`);
    assert.ok(Number(evidence[2]) > 512 && !home.includes(evidence[1]));
  }
});

test("editing the Markdown updates both pages at the same case-study URL", (t) => {
  const copy = mkdtempSync(join(portfolio, ".test-source-"));
  t.after(() => rmSync(copy, { recursive: true, force: true }));
  for (const entry of ["src", "eleventy.config.js", "package.json"]) {
    cpSync(join(portfolio, entry), join(copy, entry), { recursive: true });
  }
  const markdown = join(copy, "src/projects/regularag.md");
  const edited = readFileSync(markdown, "utf8")
    .replace(/^title: .+/m, "title: RegulaRAG Research Tool")
    .replace(/^image:\s*\r?\n(?: {2}[^\r\n]+\r?\n)+/m, "");
  writeFileSync(markdown, edited);
  writeFileSync(join(copy, "src/_data/site.json"), JSON.stringify({ professionalName: "Example Author" }));

  const pageAt = buildSite(t, copy);
  const home = pageAt("/");
  const card = home.match(/<a\b[^>]*aria-label="RegulaRAG Research Tool case study"[^>]*>[\s\S]*?<\/a>/)?.[0];
  const study = pageAt(caseStudy);
  assert.match(card, /<h3>RegulaRAG Research Tool<\/h3>/);
  assert.match(study, /<h1>RegulaRAG Research Tool<\/h1>/);
  assert.match(home, /<title>Software Engineering Portfolio \| Example Author<\/title>/);
  assert.match(study, /<title>RegulaRAG Research Tool \| Case study \| Example Author<\/title>/);
  assert.ok(!card.includes("<img") && !study.includes("<img"), "Neither page should render a missing project image");
});
