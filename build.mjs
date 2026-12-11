import { mkdir, readFile, writeFile, cp, rm, readdir } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
const pagesDir = join(root, "pages");

const header = await readFile(join(root, "partials/header.html"), "utf8");
const footer = await readFile(join(root, "partials/footer.html"), "utf8");

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(join(root, "public"), dist, { recursive: true });

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

function shell(meta, body) {
  const display = meta.display || "86";
  const active = meta.active || "";
  let nav = header.replaceAll('data-nav="' + active + '"', 'data-nav="' + active + '" aria-current="page"');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${meta.title}</title>
  <meta name="description" content="${meta.description}">
  <meta property="og:title" content="${meta.title}">
  <meta property="og:description" content="${meta.description}">
  <meta property="og:type" content="website">
  <meta name="twitter:card" content="summary">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/fonts/fonts.css">
  <link rel="stylesheet" href="/styles.css">
</head>
<body data-page="${active}" style="--fold-display:${display}px">
${nav}
${body}
${footer}
<script src="/site.js"></script>
</body>
</html>
`;
}

const files = await walk(pagesDir);
for (const file of files) {
  const raw = await readFile(file, "utf8");
  const match = raw.match(/<!--\s*([\s\S]*?)-->/);
  const meta = {};
  if (match) {
    for (const line of match[1].split("\n")) {
      const cut = line.indexOf(":");
      if (cut === -1) continue;
      meta[line.slice(0, cut).trim()] = line.slice(cut + 1).trim();
    }
  }
  const body = raw.replace(/<!--[\s\S]*?-->/, "").trim();
  const rel = relative(pagesDir, file);
  const out = join(dist, rel);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, shell(meta, body));
}

const stubs = [
  ["method/trend-filter/index.html", "The trend filter", "Long trades are considered only when the close is above its long-term average ([TODO: value from the Trend King rule note]). If it is not, the setup is skipped. Trend King does not call bottoms."],
  ["method/entry/index.html", "Entry on strength", "Entry is the first touch of a completed calendar-month high aged [TODO: value from the Trend King rule note], with the close above its long-term average, filled at that close. Published rules cost the trades that do not fit."],
  ["method/weights-and-cap/index.html", "Weights, adds and the cap", "Each unit is a share of equity set by the market's weight in the basket ([TODO: value from the Trend King rule note]), not by a risk budget. Another unit is added on each later monthly-high signal, up to a set number of units ([TODO: value from the Trend King rule note]), while total exposure stays under a cap ([TODO: value from the Trend King rule note])."],
  ["method/shared-stop/index.html", "The shared stop and target", "One stop covers the whole campaign: the highest of each unit's fill price less a multiple of long-run average true range ([TODO: value from the Trend King rule note]). There is no trailing stop. One profit target sits above the first fill, at a multiple of the same range ([TODO: value from the Trend King rule note])."],
  ["method/declines/index.html", "What the rules decline", "Setups that fail the written tests are skipped. No bottom-calling, no all-in sizing, and no replacing the written stop with a judgement in the moment."],
  ["method/revisions/index.html", "How the rules are changed", "If the method changes, the Method page gets a new revision date and Practitioner and Guided users get an update note. No return is promised."],
  ["method/software-and-education/index.html", "Software and education", "Observer, Practitioner and Guided. You run the rules in your own account. Trend King does not place trades for you. The paid tiers are not yet on sale."],
  ["public-record/index.html", "The public record", "The rules, the risk limits, the labelled hypothetical results and the live log. Credentials are available on request."],
  ["public-record/how-to-read/index.html", "How to read the numbers", "Tested results are hypothetical backtests. Each will sit next to its window, data source, engine, costs and exposure cap. They are not live results."],
  ["public-record/live-log/index.html", "Live log", "Opened 11 December 2026: a dated log of the system's signals. It records signals, not trades, and no trades have been logged yet. It is a running record, not a track record."],
  ["public-record/hypothetical-history/index.html", "Hypothetical history", "Labelled backtests, each shown next to its window, data source, engine, costs and exposure cap. They are not live results. None is published yet."],
  ["public-record/tradition/index.html", "The tradition", "Drawn from the public history of Richard Dennis, Bill Eckhardt and the Turtle Traders experiment: rules can be written down and taught. That is history, not an affiliation."],
  ["updates/index.html", "Updates", "Notes on the rules, the live log and the offer, when there is something to say."],
  ["careers/index.html", "Careers", "Trend King has no open roles listed here."],
  ["contact/index.html", "Contact", "Australia, [TODO: city]. Email: [TODO: contact email]. Legal entity: [TODO: legal entity name]. Request a conversation to speak with the founder."],
  ["disclosures/index.html", "Disclosures", "Nothing on this site is an offer, personal financial advice, or a managed account. Licence or registration status: [TODO: licence status. If none is held, this line will say so plainly]."],
  ["terms/index.html", "Terms of Use", "Use of this site is subject to these terms. Nothing here is an offer to sell or a solicitation to buy securities or financial products, and nothing here is personal financial advice."],
  ["privacy/index.html", "Privacy Policy", "Analytics may measure which pages are read. Advertising tags may measure outreach. You can opt out from the notice on any page."],
  ["fraud-notice/index.html", "Fraud Notice", "Trend King will not ask you to move money, buy a gift card, or share a password by unexpected message. Confirm any request through the published contact details: [TODO: contact email]."],
  ["anti-spam/index.html", "Anti-Spam Policy", "Commercial messages identify the sender and include a way to stop them."],
  ["acceptable-use/index.html", "Acceptable use", "Do not misuse this site, attempt to break into it, or scrape it in a way that degrades it for other readers."],
  ["start/index.html", "Request a conversation", "A conversation about the rules, the record and how you would run them in your own account. It is not a managed account and not personal advice."],
  ["live-log/index.html", "Live log", "A dated log of the system's signals, opened 11 December 2026. It records signals, not trades, and no trades have been logged yet. It is a running record, not a track record. This page is not a login and does not sign anyone in."],
  ["record/live-log/index.html", "Signal log opened 11 December 2026.", "As of 11 December 2026. A dated log of the system's signals opened on that date. It records signals, not trades, and no trades have been logged yet. When trades are logged, the losses will be included. It is not a live-money record."],
  ["record/tested-results/index.html", "Tested results will be published with their window, costs and exposure cap.", "Hypothetical. No tested results are published yet. When they are, each will be marked hypothetical, shown with its window, data source, engine, costs and exposure cap, and kept apart from the live log."],
  ["record/two-engines/index.html", "Cash-index history, tested on two engines.", "The same rules were run on two engines over the same price history. They do not match trade for trade, because their data and fill models differ. Futures, costs and slippage will differ again in live trading."],
];

for (const [rel, title, copy] of stubs) {
  const out = join(dist, rel);
  if (files.some((file) => relative(pagesDir, file) === rel)) continue;
  await mkdir(dirname(out), { recursive: true });
  const active = rel.startsWith("record") ? "record" : rel.startsWith("method") ? "method" : "";
  const body = `<main class="page">
  <p class="label grey">Trend King</p>
  <h1>${title}</h1>
  <div class="prose"><p>${copy}</p><p><a href="/start">Request a conversation</a></p></div>
</main>`;
  await writeFile(out, shell({
    title: `${title} | Trend King`,
    description: copy,
    display: "64",
    active,
  }, body));
}

// Old routes. Render keeps files from earlier deploys, so each old path is written
// as a small redirect page. That replaces the stale file at the same path.
const redirects = [
  ["investments", "method"],
  ["advisory", "offer"],
  ["advisory/sell-side-ma", "method/trend-filter"],
  ["advisory/buy-side-ma", "method/entry"],
  ["advisory/special-situations", "method/weights-and-cap"],
  ["advisory/debt-advisory", "method/shared-stop"],
  ["advisory/equity-capital", "method/declines"],
  ["advisory/capital-formation", "method/revisions"],
  ["advisory/divestitures", "method/software-and-education"],
  ["business-development", "testing"],
  ["perspectives", "record"],
  ["perspectives/graded-before-it-falls-due", "record/live-log"],
  ["perspectives/priced-for-five-percent", "record/tested-results"],
  ["perspectives/coverage-breaks-on-earnings-first", "record/two-engines"],
  ["reviews", "public-record"],
  ["reviews/interviews", "public-record/how-to-read"],
  ["reviews/interviews/andean-precious-metals", "public-record/live-log"],
  ["reviews/interviews/ashley-black", "public-record/hypothetical-history"],
  ["reviews/interviews/doosan-gridtech", "public-record/tradition"],
  ["press", "updates"],
  ["diligence", "live-log"],
  ["record/live-since-3-dec", "record/live-log"],
  ["method/units-and-cap", "method/weights-and-cap"],
];

for (const [from, to] of redirects) {
  const target = "/" + to + "/";
  const out = join(dist, from, "index.html");
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, [
    "<!DOCTYPE html>",
    '<html lang="en">',
    "<head>",
    '  <meta charset="utf-8">',
    "  <title>Moved | Trend King</title>",
    '  <meta name="robots" content="noindex">',
    '  <link rel="canonical" href="' + target + '">',
    '  <meta http-equiv="refresh" content="0; url=' + target + '">',
    "</head>",
    "<body>",
    '  <p>This page has moved to <a href="' + target + '">' + target + "</a>.</p>",
    '  <script>location.replace("' + target + '");<\/script>',
    "</body>",
    "</html>",
    "",
  ].join("\n"));
}

console.log(`Built ${files.length} pages and ${stubs.length} linked pages into dist/`);
