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
  ["advisory/sell-side-ma/index.html", "Sell-side M&A", "Strategic sales, targeted processes, and management buyouts for founder- and family-owned businesses. Preparation first: most of the price is set before a buyer sees the book."],
  ["advisory/buy-side-ma/index.html", "Buy-side M&A", "Origination, approach, and negotiation for acquirers growing by acquisition, including the diligence a seller's process leaves little room to do properly."],
  ["advisory/special-situations/index.html", "Special situations", "Balance-sheet repair, restructuring, and distressed transactions, for businesses where the capital structure rather than the operation is the binding constraint."],
  ["advisory/debt-advisory/index.html", "Debt advisory", "Senior, unitranche, mezzanine, and structured facilities: arranged, refinanced, or repaired. The credit case is built before the first conversation with a lender."],
  ["advisory/equity-capital/index.html", "Equity capital", "Minority and growth capital, sponsor equity, and co-investment. Valuation is built from peers, cost of capital, and scenarios."],
  ["advisory/capital-formation/index.html", "Capital formation", "Advisory for general partners raising limited partner capital: first-time and successor funds, continuation vehicles, and co-investment."],
  ["advisory/divestitures/index.html", "Divestitures", "Sales of a division, product line, or asset by a corporate parent, scoped around the separation questions that decide whether a buyer can underwrite what is left."],
  ["reviews/index.html", "Reviews", "Published conversations and credentials, stated in the clients' own words where they have agreed to be named."],
  ["reviews/interviews/index.html", "Case studies", "A short list of named engagements. Most of the work stays with the parties who own it."],
  ["reviews/interviews/andean-precious-metals/index.html", "Andean Precious Metals", "Advised on a $40 million refinancing with a three-month execution timeline."],
  ["reviews/interviews/ashley-black/index.html", "Ashley Black", "Advised on a $10 million financing with a two-month execution timeline, now funded."],
  ["reviews/interviews/doosan-gridtech/index.html", "Doosan GridTech", "Sell-side advice through a complex carve-out."],
  ["press/index.html", "Press", "Announcements and press releases."],
  ["careers/index.html", "Careers", "The people in the first meeting are the people who run the work. Open roles are listed here when they exist."],
  ["contact/index.html", "Contact", "Vancouver, 885 West Georgia Street, 20th Floor, +1 (778) 200-3398. New York, 745 Fifth Avenue, 5th Floor, +1 (646) 224-6922."],
  ["disclosures/index.html", "Disclosures", "Securities activities are conducted only through the registered entities named on this site. United States: Enclave Capital LLC. Canada: Parvis Investment Services Inc."],
  ["terms/index.html", "Terms of Use", "Use of this site is subject to these terms. Nothing here is an offer to sell or a solicitation to buy securities."],
  ["privacy/index.html", "Privacy Policy", "Analytics measure which pages are read. Advertising tags measure the firm's own outreach. You can opt out from the notice on any page."],
  ["fraud-notice/index.html", "Fraud Notice", "The firm will not ask you to move money, buy a gift card, or share a password by unexpected message. Confirm any request by calling a published office number."],
  ["anti-spam/index.html", "Anti-Spam Policy", "Commercial messages identify the sender and include a way to stop them."],
  ["acceptable-use/index.html", "Acceptable use", "Do not misuse this site, attempt to break into it, or scrape it in a way that degrades it for other readers."],
  ["start/index.html", "Start a conversation", "Tell us the decision in front of you. A principal reads what you send. If the work is not one we would take, we say so."],
  ["diligence/index.html", "Client login", "The client workspace is separate from this public site. This preview does not sign anyone in."],
  ["perspectives/graded-before-it-falls-due/index.html", "The 2027 maturities are being graded this year, and the grades are getting worse.", "As of 27 November 2026. KBRA counts 350 sponsor-backed middle-market companies with 107 billion dollars of direct lending debt due in 2027, against 115 and 26.9 billion left in 2026."],
  ["perspectives/priced-for-five-percent/index.html", "Loan defaults are forecast to more than double. The price of your next loan already assumes it.", "As of 24 November 2026. JPMorgan's credit analysts expect US leveraged loan defaults to reach 4.5 percent in 2027 and 4.75 percent in 2028, from 1.96 percent in October."],
  ["perspectives/coverage-breaks-on-earnings-first/index.html", "A quarter off your earnings costs you twice what a rate rise does.", "As of 20 November 2026. A 100 basis point rise in base rates takes median interest coverage from 1.68 times to 1.55. A 25 percent fall in earnings takes it to 1.26."],
];

for (const [rel, title, copy] of stubs) {
  const out = join(dist, rel);
  if (files.some((file) => relative(pagesDir, file) === rel)) continue;
  await mkdir(dirname(out), { recursive: true });
  const active = rel.startsWith("perspectives") ? "perspectives" : rel.startsWith("advisory") ? "advisory" : "";
  const body = `<main class="page">
  <p class="label grey">Kadenwood Group</p>
  <h1>${title}</h1>
  <div class="prose"><p>${copy}</p><p><a href="/start">Start a conversation</a></p></div>
</main>`;
  await writeFile(out, shell({
    title: `${title} | Kadenwood Group`,
    description: copy,
    display: "64",
    active,
  }, body));
}

console.log(`Built ${files.length} pages and ${stubs.length} linked pages into dist/`);
