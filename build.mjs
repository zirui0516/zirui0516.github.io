import { readFile, writeFile } from "node:fs/promises";

const file = (path) => new URL(path, import.meta.url);
const publications = JSON.parse(await readFile(file("data/publications.json"), "utf8"));
const journalMetrics = JSON.parse(await readFile(file("data/journal-metrics.json"), "utf8"));
const honors = JSON.parse(await readFile(file("data/honors.json"), "utf8"));

const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => entities[character]);
}

function externalUrl(value) {
  if (new URL(value).protocol !== "https:") throw new Error(`Expected an HTTPS link, got ${value}`);
  return escapeHtml(value);
}

const resourceIcons = new Map([["doi.org", "doi.png"], ["github.com", "github.svg"]]);

function paperLinks(paper, prefix) {
  return paper.tags.map(({ text, link }) => {
    const icon = resourceIcons.get(new URL(link).hostname);
    const mark = icon ? `<img src="${prefix}assets/icons/${icon}" width="16" height="16" alt="">` : "";
    const label = escapeHtml(`${text} for ${paper.shortName || paper.title}`);
    return `<a class="resource-pill" href="${externalUrl(link)}" aria-label="${label}" title="${label}">${mark}${escapeHtml(text)}</a>`;
  }).join("\n");
}

function figurePath(path, prefix) {
  return path.startsWith("https://") ? externalUrl(path) : escapeHtml(prefix + path);
}

function journalLinks(venue, prefix) {
  const journal = journalMetrics.journals[venue];
  if (!journal) return "";
  const quartiles = [...new Set(Object.values(journal.jcrQuartiles))].join(" / ");
  const subjects = Object.entries(journal.jcrQuartiles).map(([category, q]) => `${category} (${q})`).join(" · ");
  const source = `LetPub ${journalMetrics.edition}`;
  const ifLabel = escapeHtml(`Impact factor ${journal.impactFactor} for ${venue}. View on ${source}.`);
  const jcrLabel = escapeHtml(`JCR quartiles by impact factor for ${venue}. ${subjects}. View on ${source}.`);
  const ifUrl = `https://www.letpub.com.cn/index.php?page=journalapp&view=search&searchissn=${encodeURIComponent(journal.issn)}`;
  const jcrUrl = `https://www.letpub.com/journal-selector/journal/${encodeURIComponent(journal.letPubId)}`;
  return `<span class="journal-metrics">
    <a href="${externalUrl(ifUrl)}" aria-label="${ifLabel}" title="${ifLabel}"><img src="${prefix}assets/icons/letpub.ico" width="14" height="14" alt="">IF ${escapeHtml(journal.impactFactor)}</a>
    <a href="${externalUrl(jcrUrl)}" aria-label="${jcrLabel}" title="${jcrLabel}">JCR ${escapeHtml(quartiles)}</a>
  </span>`;
}

function publicationCard(paper, prefix, heading) {
  const names = paper.authors.map((name) => {
    const display = name === "Zirui Fang" ? `<strong>${escapeHtml(name)}</strong>` : escapeHtml(name);
    return paper.coFirstAuthors?.includes(name) ? display + '<sup title="Co-first author">†</sup>' : display;
  }).join(", ");
  const figureLabel = escapeHtml(`View the full-size figure for ${paper.shortName || paper.title}`);
  const figure = paper.thumbnail ? `<a class="publication-figure" href="${figurePath(paper.figure || paper.thumbnail, prefix)}" aria-label="${figureLabel}" title="${figureLabel}">
    <img src="${figurePath(paper.thumbnail, prefix)}" alt="${escapeHtml(paper.alt || paper.title)}" loading="lazy" decoding="async">
  </a>` : "";
  return `<li class="publication-card citation" id="${escapeHtml(paper.id)}">
  ${figure}
  <div class="publication-copy">
    <${heading} class="publication-title"><a href="${externalUrl(paper.tags[0].link)}">${escapeHtml(paper.title)}</a></${heading}>
    <p class="authors">${names}</p>
    <p class="venue"><span>${escapeHtml(paper.venue)}</span><span class="paper-year">${escapeHtml(paper.year)}</span>${journalLinks(paper.venue, prefix)}</p>
    <div class="paper-links">${paperLinks(paper, prefix)}</div>
  </div>
</li>`;
}

function yearGroup(year, papers) {
  return `<div id="year-${escapeHtml(year)}" class="pub-year-group">
  <h3 class="pub-year">${escapeHtml(year)}</h3>
  <ul class="publication-list">
    ${papers.map((paper) => publicationCard(paper, "../", "h4")).join("\n")}
  </ul>
</div>`;
}

function manuscript(paper) {
  return `<li class="citation" id="${escapeHtml(paper.id)}">
  <h3 class="citation-title">${escapeHtml(paper.title)}</h3>
  <p class="role">${escapeHtml(paper.role)}</p>
</li>`;
}

function honorRow(honor) {
  return `<li class="honor">
  <span class="honor-date">${escapeHtml(honor.year)}</span>
  <p class="honor-description">${escapeHtml(honor.award)}, ${escapeHtml(honor.event)}</p>
</li>`;
}

// Keep the generated markup in the HTML so both pages also open directly from disk.
function replaceSection(html, name, content) {
  const start = `<!-- ${name}:start -->`;
  const end = `<!-- ${name}:end -->`;
  const startAt = html.indexOf(start);
  const endAt = html.indexOf(end, startAt + start.length);
  if (startAt < 0 || endAt < 0) throw new Error(`Missing HTML markers for ${name}`);
  const indent = html.slice(html.lastIndexOf("\n", startAt) + 1, startAt);
  const lines = content.split("\n").map((line) => indent + line).join("\n");
  return html.slice(0, startAt + start.length) + "\n" + lines + "\n" + indent + html.slice(endAt);
}

const published = publications.filter((paper) => paper.type === "accepted")
  .sort((a, b) => Number(b.year) - Number(a.year));
const manuscripts = publications.filter((paper) => paper.type === "under-review");
const years = [...new Set(published.map((paper) => paper.year))].sort((a, b) => b - a);

const homePath = file("index.html");
let home = await readFile(homePath, "utf8");
home = replaceSection(home, "homepage-papers", published.map((paper) => publicationCard(paper, "", "h3")).join("\n"));
home = replaceSection(home, "honors", honors.map(honorRow).join("\n"));

const listPath = file("pages/all-publications.html");
let list = await readFile(listPath, "utf8");
const navigation = years.map((year) => `<a href="#year-${escapeHtml(year)}">${escapeHtml(year)}</a>`);
let additionalSection = "";
if (manuscripts.length) {
  navigation.push('<a href="#manuscripts">Manuscripts under review</a>');
  additionalSection = `<section id="manuscripts" class="manuscript-section" aria-labelledby="manuscripts-title">
  <div class="section-header"><h2 id="manuscripts-title">Manuscripts under review</h2></div>
  <ul class="citation-list">
    ${manuscripts.map(manuscript).join("\n")}
  </ul>
</section>`;
}
list = replaceSection(list, "publication-nav", navigation.join("\n"));
list = replaceSection(list, "published", years.map((year) =>
  yearGroup(year, published.filter((paper) => paper.year === year))
).join("\n"));
list = replaceSection(list, "additional", additionalSection);

await Promise.all([writeFile(homePath, home), writeFile(listPath, list)]);
console.log(`Rendered ${published.length} journal articles on each page and ${manuscripts.length} manuscripts.`);
