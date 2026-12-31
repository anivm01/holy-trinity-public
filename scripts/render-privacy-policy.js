// Serve the full policy to crawlers and readers that do not execute the React bundle.
const fs = require("node:fs");
const path = require("node:path");
const { en, bg } = require("../src/pages/PrivacyPolicyPage/policies");

const build = path.resolve(__dirname, "../build");
const template = fs.readFileSync(path.join(build, "index.html"), "utf8");
const directory = path.join(build, "privacy-policy");
const escapeAttribute = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

// A static host serves the same HTML for either query string. React selects
// the requested language on startup, while both translations remain crawlable.
const page = template
  .replace(/<title>(.*?)<\/title>/, (_, title) =>
    `<title data-site-title="${escapeAttribute(title)}">${en.pageTitle}</title>`)
  .replace(/<meta name="description" content="([^"]*)"\s*\/>/, (_, description) =>
    `<meta name="description" data-site-description="${description}" content="${escapeAttribute(en.description)}" />`)
  .replace('<div id="root"></div>', `<div id="root">
    <main class="privacy-policy">
      <a href="#bg" lang="bg">${bg.title}</a>
      <article lang="en">${en.html}</article>
      <article lang="bg" id="bg">${bg.html}</article>
    </main>
  </div>`);

if (!page.includes("data-site-title") || !page.includes("data-site-description") || !page.includes(bg.html)) {
  throw new Error("The public HTML template changed. Check the static privacy policy before publishing.");
}

fs.mkdirSync(directory, { recursive: true });
fs.writeFileSync(path.join(directory, "index.html"), page);
