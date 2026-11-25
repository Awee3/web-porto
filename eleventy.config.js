import { readFile } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { preparePortfolio } from "./lib/portfolio.js";

export default function (eleventy) {
  eleventy.addDataExtension("json", {
    read: false,
    async parser(path) {
      const data = JSON.parse((await readFile(path, "utf8")).trimStart());
      if (basename(path) === "portfolio.json") {
        return preparePortfolio(data, resolve(dirname(path), ".."));
      }
      return data;
    },
  });
  eleventy.setNunjucksEnvironmentOptions({ autoescape: true });
  eleventy.addPassthroughCopy("src/assets");
  eleventy.addWatchTarget("src/assets/projects/");
  return { dir: { input: "src", output: "_site" }, templateFormats: ["njk"] };
}
