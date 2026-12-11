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
  ["advisory/sell-side-ma/index.html", "The trend filter", "Long trades are considered only when the close is above the 200-day average. If it is not, the setup is skipped. Trend King does not call bottoms."],
  ["advisory/buy-side-ma/index.html", "Entry on strength", "Entry is the first touch of a completed calendar-month high aged 20 to 365 days, with the close above the 200-day average. Published rules cost the trades that do not fit."],
  ["advisory/special-situations/index.html", "Units and the cap", "Risk is 3% of equity per unit, up to four units, with a 150% exposure cap. Adds are taken only after the market has moved in the trade's favour."],
  ["advisory/debt-advisory/index.html", "The shared stop", "The initial stop is 6.5 times the 180-day average true range. The trail is a 10.5 times ATR(180) chandelier. One shared, ratcheting stop covers the units."],
  ["advisory/equity-capital/index.html", "What the rules decline", "Setups that fail the written tests are skipped. No bottom-calling, no all-in sizing, and no replacing the written stop with a judgement in the moment."],
  ["advisory/capital-formation/index.html", "How the rules are changed", "If the method changes, the Method page gets a new revision date and Practitioner and Guided users get an update note. No return is promised."],
  ["advisory/divestitures/index.html", "Software and education", "Observer, Practitioner and Guided. You run the rules in your own account. Trend King does not place trades for you. The paid tiers are not yet on sale."],
  ["reviews/index.html", "The public record", "The rules, the risk limits, the labelled hypothetical results and the live log. Credentials are available on request."],
  ["reviews/interviews/index.html", "How to read the numbers", "Tested results are hypothetical backtests. Each will sit next to its window, data source, engine, costs and exposure cap. They are not live results."],
  ["reviews/interviews/andean-precious-metals/index.html", "Live log", "Started 3 December 2026: a dated log kept by the founder, losses included. It is a running record, not a track record."],
  ["reviews/interviews/ashley-black/index.html", "Hypothetical history", "Labelled backtests, each shown next to its window, data source, engine, costs and exposure cap. They are not live results. None is published yet."],
  ["reviews/interviews/doosan-gridtech/index.html", "The tradition", "Drawn from the public history of Richard Dennis, Bill Eckhardt and the Turtle Traders experiment: rules can be written down and taught. That is history, not an affiliation."],
  ["press/index.html", "Updates", "Notes on the rules, the live log and the offer, when there is something to say."],
  ["careers/index.html", "Careers", "Trend King has no open roles listed here."],
  ["contact/index.html", "Contact", "Australia, [TODO: city]. Email: [TODO: contact email]. Legal entity: [TODO: legal entity name]. Request a conversation to speak with the founder, who trades the rules."],
  ["disclosures/index.html", "Disclosures", "Nothing on this site is an offer, personal financial advice, or a managed account. Licence or registration status: [TODO: licence status. If none is held, this line will say so plainly]."],
  ["terms/index.html", "Terms of Use", "Use of this site is subject to these terms. Nothing here is an offer to sell or a solicitation to buy securities or financial products, and nothing here is personal financial advice."],
  ["privacy/index.html", "Privacy Policy", "Analytics may measure which pages are read. Advertising tags may measure outreach. You can opt out from the notice on any page."],
  ["fraud-notice/index.html", "Fraud Notice", "Trend King will not ask you to move money, buy a gift card, or share a password by unexpected message. Confirm any request through the published contact details: [TODO: contact email]."],
  ["anti-spam/index.html", "Anti-Spam Policy", "Commercial messages identify the sender and include a way to stop them."],
  ["acceptable-use/index.html", "Acceptable use", "Do not misuse this site, attempt to break into it, or scrape it in a way that degrades it for other readers."],
  ["start/index.html", "Request a conversation", "A conversation about the rules, the record and how you would run them in your own account. The person on the call is the person who trades the rules. It is not a managed account and not personal advice."],
  ["diligence/index.html", "Live log", "A dated log, losses included, starting 3 December 2026. It is a running record, not a track record. This page is not a login and does not sign anyone in."],
  ["perspectives/graded-before-it-falls-due/index.html", "Live since 3 December 2026, losses included.", "As of 3 December 2026. Drew Kilburn began trading these rules with his own capital on that date. The log is dated and it lengthens with every trade. It is not a multi-year live record."],
  ["perspectives/priced-for-five-percent/index.html", "Tested results will be published with their window, costs and exposure cap.", "Hypothetical. No tested results are published yet. When they are, each will be marked hypothetical, shown with its window, data source, engine, costs and exposure cap, and kept apart from the live log."],
  ["perspectives/coverage-breaks-on-earnings-first/index.html", "Cash-index history, tested on two engines.", "The same rules were run on two engines over the same price history. They do not match trade for trade, because their data and fill models differ. Futures, costs and slippage will differ again in live trading."],
];

for (const [rel, title, copy] of stubs) {
  const out = join(dist, rel);
  if (files.some((file) => relative(pagesDir, file) === rel)) continue;
  await mkdir(dirname(out), { recursive: true });
  const active = rel.startsWith("perspectives") ? "perspectives" : rel.startsWith("advisory") ? "advisory" : "";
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

console.log(`Built ${files.length} pages and ${stubs.length} linked pages into dist/`);
