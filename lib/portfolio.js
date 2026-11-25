import { stat } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { imageSizeFromFile } from "image-size/fromFile";

function text(value, field, required = false) {
  const result = value ?? "";
  if (typeof result !== "string" || (required && !result.trim())) {
    throw new Error(`${field} must contain ${required ? "non-empty " : ""}text.`);
  }
  return result.trim();
}

function list(value, field) {
  if (value == null) return [];
  if (!Array.isArray(value)) throw new Error(`${field} must be a list.`);
  return value;
}

function isWebUrl(value) {
  return /^https?:\/\//i.test(value) && URL.canParse(value);
}

function contactLink(value) {
  const contact = text(value, "contact");
  if (!contact) return null;
  if (isWebUrl(contact)) return { label: contact, url: contact };
  const email = contact.replace(/^mailto:/i, "");
  if (/^[^\s@:/?#]+@[^\s@:/?#]+\.[^\s@:/?#]+$/.test(email)) {
    return { label: email, url: `mailto:${email}` };
  }
  throw new Error("contact must be an email address or an HTTP(S) profile URL.");
}

async function localAsset(value, base, field) {
  const prefix = "assets/projects/";
  if (!value.startsWith(prefix) || value.includes("\\")) {
    throw new Error(`${field} must use a path under ${prefix}`);
  }
  const file = new URL(value, base);
  if (!file.href.startsWith(new URL(prefix, base).href)) {
    throw new Error(`${field} points outside ${prefix}`);
  }
  try {
    const path = fileURLToPath(file);
    if (!(await stat(path)).isFile()) throw new Error("expected a file");
    return { path, url: file.href.slice(base.href.length) };
  } catch (error) {
    throw new Error(`${field} could not open "${value}".`, { cause: error });
  }
}

async function projectEntry(item, index, base) {
  const title = text(item?.title, `Project ${index + 1} title`, true);
  const links = [];
  for (const link of list(item.links, `${title} links`)) {
    const label = text(link?.label, `${title} link label`, true);
    const field = `${title} link "${label}"`;
    const url = text(link.url, field, true);
    links.push({ label, url: isWebUrl(url) ? url : (await localAsset(url, base, field)).url });
  }

  const screenshots = [];
  for (const shot of list(item.screenshots, `${title} screenshots`)) {
    const field = `${title} screenshot ${screenshots.length + 1}`;
    const alt = text(shot?.alt, `${field} alt text`, true);
    const asset = await localAsset(text(shot.src, `${field} path`, true), base, field);
    try {
      const { width, height, orientation } = await imageSizeFromFile(asset.path);
      if (!width || !height) throw new Error("missing image dimensions");
      const rotated = orientation >= 5 && orientation <= 8;
      screenshots.push({
        src: asset.url, alt, caption: text(shot.caption, `${field} caption`),
        width: rotated ? height : width, height: rotated ? width : height,
      });
    } catch (error) {
      throw new Error(`${field} could not read "${shot.src}": ${error.message}`, { cause: error });
    }
  }
  return {
    title, summary: text(item.summary, `${title} summary`),
    contribution: text(item.contribution, `${title} contribution`), links, screenshots,
  };
}

export async function preparePortfolio(data, sourceDirectory) {
  const name = text(data?.name, "Portfolio name", true);
  const base = pathToFileURL(resolve(sourceDirectory) + sep);
  const projects = await Promise.all(list(data.projects, "projects").map(
    (item, index) => projectEntry(item, index, base),
  ));
  const background = data.background ?? {};
  if (typeof background !== "object" || Array.isArray(background)) {
    throw new Error("background must be an object.");
  }
  const bio = text(background.bio, "background.bio");
  const entries = {};
  for (const key of ["skills", "education", "experience"]) {
    entries[key] = list(background[key], `background.${key}`)
      .map((entry) => text(entry, `background.${key} entry`)).filter(Boolean);
  }
  const hasBackground = bio || Object.values(entries).some((values) => values.length);
  return {
    name, intro: text(data.intro, "intro"), contact: contactLink(data.contact), projects,
    background: hasBackground ? { bio, ...entries } : null,
  };
}
