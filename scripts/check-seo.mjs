import assert from "node:assert/strict"
import http from "node:http"
import https from "node:https"

const origin = process.argv[2] ?? "http://127.0.0.1:3100"
const production = "https://iiode.com"
const paths = ["/", "/about", "/collaborations", "/downloads", "/preorder"]
const languages = ["en", "fr", "de"]
const localize = (path, language) => language === "en" ? path : `/${language}${path === "/" ? "" : path}`
const normalize = (url) => new URL(url).href
const expectedUrl = (path, language) => normalize(`${production}${localize(path, language)}`)

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [match[1].toLowerCase(), match[2]]))
}

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((match) => attributes(match[0]))
}

async function fetchPage(path, options = {}) {
  return fetch(new URL(path, origin), { redirect: "manual", signal: AbortSignal.timeout(20000), ...options })
}

const titles = new Set()
const descriptions = new Set()
for (const language of languages) {
  for (const path of paths) {
    const url = localize(path, language)
    const response = await fetchPage(url, { headers: {
      "user-agent": "Googlebot",
      // Neither stale cookies nor caller-supplied internal headers may override the URL.
      cookie: `iiode-locale=${language === "fr" ? "de" : "fr"}`,
      "x-iiode-locale": language === "fr" ? "de" : "fr",
    } })
    assert.equal(response.status, 200, url)
    const html = await response.text()
    assert.equal(tags(html, "html")[0].lang, language, `${url} HTML language`)
    const links = tags(html, "link")
    const canonicals = links.filter((link) => link.rel === "canonical")
    assert.equal(canonicals.length, 1, `${url} one canonical`)
    assert.equal(normalize(canonicals[0].href), expectedUrl(path, language), `${url} canonical`)
    const alternates = links.filter((link) => link.rel === "alternate" && link.hreflang)
    assert.equal(alternates.length, 4, `${url} alternate count`)
    for (const alternate of [...languages, "x-default"]) {
      assert.equal(normalize(alternates.find((link) => link.hreflang === alternate)?.href),
        expectedUrl(path, alternate === "x-default" ? "en" : alternate), `${url} ${alternate} alternate`)
    }
    const meta = tags(html, "meta")
    assert.ok(!meta.some((tag) => tag.name === "robots" && /noindex/.test(tag.content)), `${url} indexable`)
    assert.equal(normalize(meta.find((tag) => tag.property === "og:url")?.content), expectedUrl(path, language))
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
    const description = meta.find((tag) => tag.name === "description")?.content
    assert.ok(title && description, `${url} title and description`)
    assert.ok(!titles.has(title), `${url} distinct title`)
    assert.ok(!descriptions.has(description), `${url} distinct description`)
    titles.add(title)
    descriptions.add(description)
    const anchors = tags(html, "a")
    for (const destination of paths) {
      assert.ok(anchors.some((anchor) => anchor.href === localize(destination, language)), `${url} navigation to ${destination}`)
    }
    assert.ok(html.includes("<head>") && html.slice(0, html.indexOf("</head>")).includes('rel="canonical"'), `${url} crawler metadata in head`)
  }
}

const sitemapResponse = await fetchPage("/sitemap.xml")
assert.equal(sitemapResponse.status, 200)
const sitemap = await sitemapResponse.text()
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1])
assert.equal(entries.length, 15, "15 sitemap URLs")
assert.ok(!/<lastmod>|<priority>|<changefreq>/.test(sitemap), "no artificial dates or unused sitemap hints")
const expectedEntries = paths.flatMap((path) => languages.map((language) => expectedUrl(path, language)))
assert.deepEqual(entries.map((entry) => normalize(entry.match(/<loc>(.*?)<\/loc>/)[1])).sort(), expectedEntries.sort())
for (const entry of entries) {
  const location = normalize(entry.match(/<loc>(.*?)<\/loc>/)[1])
  const path = new URL(location).pathname.replace(/^\/(fr|de)(?=\/|$)/, "") || "/"
  const alternates = tags(entry, "xhtml:link")
  assert.equal(alternates.length, 4, `${location} sitemap alternates`)
  for (const language of [...languages, "x-default"]) {
    assert.equal(normalize(alternates.find((link) => link.hreflang === language)?.href),
      expectedUrl(path, language === "x-default" ? "en" : language))
  }
}

for (const language of languages) {
  for (const path of ["/termsconditions", "/downloads/press-preview-ready"]) {
    const url = localize(path, language)
    const response = await fetchPage(url)
    assert.equal(response.status, 200, url)
    const html = await response.text()
    assert.ok(tags(html, "meta").some((tag) => tag.name === "robots" && /noindex/.test(tag.content)), `${url} noindex`)
    assert.equal(normalize(tags(html, "link").find((tag) => tag.rel === "canonical")?.href), expectedUrl(path, language))
    assert.ok(!tags(html, "link").some((tag) => tag.hreflang), `${url} no language alternates`)
  }
}

for (const path of ["/seo-check-missing", "/fr/seo-check-missing", "/de/seo-check-missing", "/es/about", "/fr/api/theme"]) {
  const response = await fetchPage(path)
  assert.equal(response.status, 404, `${path} real 404`)
  assert.ok((await response.text()).includes("noindex"), `${path} not indexable`)
}
for (const path of ["/en", "/en/about?ref=seo-check", "/fr/about/"]) {
  const response = await fetchPage(path)
  assert.equal(response.status, 308, `${path} permanent redirect`)
  const target = new URL(response.headers.get("location"), origin)
  assert.equal(target.origin, new URL(origin).origin, `${path} redirect stays on the public origin`)
  const expected = path.startsWith("/en") ? path.replace(/^\/en/, "") || "/" : "/fr/about"
  assert.equal(`${target.pathname}${target.search}`, expected)
}
// Use node:http: the Fetch API can ignore an explicit Host header.
const wwwUrl = new URL("/fr/about?ref=seo-check", origin)
const www = await new Promise((resolve, reject) => {
  const transport = wwwUrl.protocol === "https:" ? https : http
  transport.get(wwwUrl, { headers: { Host: "www.iiode.com" }, timeout: 20000 }, (response) => {
    response.resume()
    response.on("end", () => resolve(response))
  }).on("error", reject).on("timeout", function () { this.destroy(new Error("www check timed out")) })
})
assert.equal(www.statusCode, 308, "www permanent redirect")
assert.equal(www.headers.location, `${production}/fr/about?ref=seo-check`)
const robots = await fetchPage("/robots.txt")
assert.ok((await robots.text()).includes(`Sitemap: ${production}/sitemap.xml`))
const api = await fetchPage("/api/theme")
assert.equal(api.status, 405, "API endpoint remains unprefixed")
console.log("SEO checks passed: 15 language pages, canonical/hreflang metadata, sitemap, exclusions, redirects and real 404s.")
