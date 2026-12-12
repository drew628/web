// Points every page of the old address (trend-king.onrender.com) at the one Trend King
// service, keeping the path, query and hash. Runs after build.mjs only in this repo's
// "build" script; Highwater's copy of the site runs build.mjs alone, so it never redirects.
import { readFile, writeFile, readdir } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HOME = "https://highwater-9o2t.onrender.com";
const dist = join(dirname(fileURLToPath(import.meta.url)), "dist");

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out;
}

let count = 0;
for (const file of await htmlFiles(dist)) {
  const rel = relative(dist, file).split(sep).join("/");
  const path = "/" + rel.replace(/(^|\/)index\.html$/, "$1");
  const target = HOME + path;
  const tags = [
    '<meta http-equiv="refresh" content="0; url=' + target + '">',
    '<link rel="canonical" href="' + target + '">',
    "<script>if (location.hostname !== " + JSON.stringify(new URL(HOME).hostname) + ") location.replace(" +
      JSON.stringify(HOME) + " + location.pathname + location.search + location.hash);<\/script>",
  ].join("\n  ");
  const html = await readFile(file, "utf8");
  if (!/<head>/i.test(html)) throw new Error("No <head> in " + rel);
  await writeFile(file, html.replace(/<head>/i, "<head>\n  " + tags));
  count += 1;
}
console.log("Redirected " + count + " pages to " + HOME);
