const baseUrl = new URL(process.env.SEO_AUDIT_BASE_URL ?? "http://localhost:3000");
let canonicalOrigin;
const routes = [
  { path: "/", index: true, h1: true },
  { path: "/explore", conditional: true, h1: true },
  { path: "/about", index: true, h1: true },
  { path: "/impact", index: true, h1: true },
  { path: "/become-a-vendor", index: true, h1: true },
  { path: "/contact", index: true, h1: true },
  { path: "/food-safety", index: true, h1: true },
  { path: "/terms", index: false, h1: true },
  { path: "/privacy", index: false, h1: true },
  { path: "/cookies", index: false, h1: true },
  { path: "/login", redirectTo: "/" },
  { path: "/register", redirectTo: "/" },
  { path: "/vendor/login", index: false, h1: true },
  { path: "/account", redirectTo: "/login" },
  { path: "/admin/login", index: false, h1: true },
];
const failures = [];
const report = [];
const titlesByRoute = new Map();
const descriptionsByRoute = new Map();

function fail(message) {
  failures.push(message);
  report.push(`✗ ${message}`);
}

function oneMatch(html, pattern) {
  return [...html.matchAll(pattern)];
}

async function fetchPage(path, redirect = "follow") {
  const response = await fetch(new URL(path, baseUrl), { redirect });
  return { response, html: await response.text() };
}

for (const route of routes) {
  try {
    const { response, html } = await fetchPage(route.path, route.redirectTo ? "manual" : "follow");
    if (route.redirectTo) {
      const destination = response.headers.get("location");
      if (response.status < 300 || response.status >= 400 || !destination) {
        fail(`${route.path}: expected a redirect in the authentication flow`);
      } else if (new URL(destination, baseUrl).origin !== baseUrl.origin || new URL(destination, baseUrl).pathname !== route.redirectTo) {
        fail(`${route.path}: authentication redirect must remain on site route ${route.redirectTo}`);
      } else {
        report.push(`✓ ${route.path} redirects to ${route.redirectTo}`);
      }
      continue;
    }
    const titles = oneMatch(html, /<title(?:\s[^>]*)?>([\s\S]*?)<\/title>/gi);
    const descriptions = oneMatch(html, /<meta\b(?=[^>]*\bname=["']description["'])(?=[^>]*\bcontent=["']([^"']*)["'])[^>]*>/gi);
    const canonicals = oneMatch(html, /<link\b(?=[^>]*\brel=["']canonical["'])(?=[^>]*\bhref=["']([^"']+)["'])[^>]*>/gi);
    const robots = oneMatch(html, /<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["']([^"']*)["'])[^>]*>/gi);
    const h1s = oneMatch(html, /<h1(?:\s[^>]*)?>/gi);
    const ogTitle = oneMatch(html, /<meta\b(?=[^>]*\bproperty=["']og:title["'])/gi);
    const ogDescription = oneMatch(html, /<meta\b(?=[^>]*\bproperty=["']og:description["'])/gi);
    const ogUrl = oneMatch(html, /<meta\b(?=[^>]*\bproperty=["']og:url["'])/gi);
    const ogImage = oneMatch(html, /<meta\b(?=[^>]*\bproperty=["']og:image["'])/gi);
    const twitterCard = oneMatch(html, /<meta\b(?=[^>]*\bname=["']twitter:card["'])/gi);

    if (!response.ok) fail(`${route.path}: expected HTTP 200, got ${response.status}`);
    if (titles.length !== 1 || !titles[0][1].trim()) fail(`${route.path}: expected exactly one non-empty title`);
    if (descriptions.length !== 1 || !descriptions[0][1].trim()) fail(`${route.path}: expected exactly one non-empty description`);
    const isIndexable = robots.length && !/\bnoindex\b/i.test(robots[0][1]);
    if (isIndexable && titles[0]?.[1]) titlesByRoute.set(route.path, titles[0][1].trim());
    if (isIndexable && descriptions[0]?.[1]) descriptionsByRoute.set(route.path, descriptions[0][1].trim());
    if (canonicals.length > 1 || route.index && canonicals.length !== 1) fail(`${route.path}: expected one canonical URL on indexable pages`);
    else if (canonicals.length === 1) {
      const origin = new URL(canonicals[0][1], baseUrl).origin;
      canonicalOrigin ??= origin;
      if (origin !== canonicalOrigin) fail(`${route.path}: canonical origin differs from ${canonicalOrigin}`);
    }
    if (route.h1 && h1s.length !== 1) fail(`${route.path}: expected exactly one H1, got ${h1s.length}`);
    if (!robots.length) fail(`${route.path}: robots directive is missing`);
    if (route.index && [ogTitle, ogDescription, ogUrl, ogImage, twitterCard].some((tags) => tags.length !== 1)) {
      fail(`${route.path}: expected one complete Open Graph and X card`);
    }

    if (route.index && robots.length && !/\bindex\b/i.test(robots[0][1])) fail(`${route.path}: expected an indexable page`);
    if (route.index === false && robots.length && !/\bnoindex\b/i.test(robots[0][1])) fail(`${route.path}: expected noindex`);
    if (route.conditional && robots.length && !/\b(?:index|noindex)\b/i.test(robots[0][1])) fail(`${route.path}: invalid conditional robots directive`);

    report.push(`${response.ok ? "✓" : "✗"} ${route.path} (${response.status})`);
  } catch (error) {
    fail(`${route.path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

for (const [label, values] of [["title", titlesByRoute], ["description", descriptionsByRoute]]) {
  const routesByValue = new Map();
  for (const [path, value] of values) routesByValue.set(value, [...(routesByValue.get(value) ?? []), path]);
  for (const [value, paths] of routesByValue) {
    if (paths.length > 1) fail(`Duplicate ${label} across ${paths.join(", ")}: ${value}`);
  }
}

try {
  const { response, html } = await fetchPage("/explore?category=baked_good&sort=price-asc");
  const robots = oneMatch(html, /<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["']([^"']*)["'])[^>]*>/gi);
  const canonical = oneMatch(html, /<link\b(?=[^>]*\brel=["']canonical["'])(?=[^>]*\bhref=["']([^"']+)["'])[^>]*>/gi);
  if (!response.ok || !robots.some((tag) => /\bnoindex\b/i.test(tag[1]))) fail("Filtered Explore URL must be noindex");
  if (canonical.length !== 1 || new URL(canonical[0][1], baseUrl).pathname !== "/explore" || new URL(canonical[0][1], baseUrl).origin !== canonicalOrigin) fail("Filtered Explore URL must canonicalize to the clean /explore URL");
  if (response.ok) report.push("✓ filtered Explore URL is noindex and canonicalized");
} catch (error) {
  fail(`Filtered Explore URL: ${error instanceof Error ? error.message : String(error)}`);
}

try {
  const { response, html } = await fetchPage("/");
  const csp = response.headers.get("content-security-policy") ?? "";
  if (!csp.includes("https://www.googletagmanager.com")
    || !csp.includes("https://www.google-analytics.com")
    || !csp.includes("https://region1.google-analytics.com")
    || !csp.includes("https://analytics.google.com")) {
    fail("Content Security Policy must allow the Google Analytics script and collection endpoints");
  } else {
    report.push("✓ Content Security Policy allows Google Analytics endpoints");
  }

  const jsonLdScripts = oneMatch(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi);
  let structuredDataValid = false;
  try {
    const graph = JSON.parse(jsonLdScripts[0][1]);
    const entities = Array.isArray(graph["@graph"]) ? graph["@graph"] : [graph];
    structuredDataValid = graph["@context"] === "https://schema.org"
      && entities.some((entity) => entity["@type"] === "WebSite" && entity.name === "NourishGo")
      && entities.some((entity) => entity["@type"] === "Organization");
  } catch {
    structuredDataValid = false;
  }
  if (!structuredDataValid) fail("Homepage JSON-LD must be valid and identify the NourishGo Website and Organization");
  else report.push("✓ homepage Organization and WebSite JSON-LD");

  const image = oneMatch(html, /<meta\b(?=[^>]*\bproperty=["']og:image["'])(?=[^>]*\bcontent=["']([^"']+)["'])[^>]*>/gi);
  const requiredImageMetadata = ["og:image:secure_url", "og:image:type", "og:image:width", "og:image:height", "og:image:alt"];
  for (const property of requiredImageMetadata) {
    if (oneMatch(html, new RegExp(`<meta\\b(?=[^>]*\\bproperty=["']${property}["'])`, "gi")).length !== 1) {
      fail(`Homepage must emit exactly one ${property} tag`);
    }
  }
  if (!response.ok || image.length !== 1) {
    fail("Homepage must emit exactly one Open Graph image");
  } else {
    const imageUrl = new URL(image[0][1], baseUrl);
    if (imageUrl.protocol !== "https:" && imageUrl.hostname !== "localhost") fail("Open Graph image must use HTTPS outside localhost");
    const fetchUrl = imageUrl.origin === canonicalOrigin && canonicalOrigin !== baseUrl.origin
      ? new URL(imageUrl.pathname, baseUrl)
      : imageUrl;
    const imageResponse = await fetch(fetchUrl);
    if (!imageResponse.ok || !imageResponse.headers.get("content-type")?.startsWith("image/")) fail(`Open Graph image is not retrievable: ${fetchUrl}`);
    else report.push("✓ Open Graph image is absolute and retrievable");
  }
} catch (error) {
  fail(`Open Graph image: ${error instanceof Error ? error.message : String(error)}`);
}

try {
  const { response, html } = await fetchPage("/robots.txt");
  const sitemap = html.match(/^Sitemap:\s*(\S+)\s*$/im)?.[1];
  if (!response.ok || !sitemap) fail("robots.txt must return HTTP 200 and identify the sitemap");
  else if (new URL(sitemap).origin !== canonicalOrigin) fail("robots.txt sitemap URL must use the page canonical origin");
  else report.push("✓ robots.txt sitemap URL");
} catch (error) {
  fail(`robots.txt: ${error instanceof Error ? error.message : String(error)}`);
}

try {
  const response = await fetch(new URL("/api/analytics/config", baseUrl), { cache: "no-store" });
  const config = await response.json();
  const measurementId = config?.measurementId;
  if (!response.ok) fail(`Analytics configuration returned HTTP ${response.status}: ${config?.error ?? "unknown error"}`);
  else if (typeof measurementId !== "string" || !/^G-[A-Z0-9]+$/i.test(measurementId)) {
    fail("Analytics configuration must return a valid, configured GA4 Measurement ID");
  } else if (process.env.SEO_EXPECT_GA_ID && measurementId !== process.env.SEO_EXPECT_GA_ID) {
    fail("Analytics configuration did not return the runtime-injected GA4 Measurement ID");
  } else if (!response.headers.get("cache-control")?.includes("no-store")) {
    fail("Analytics configuration must not be cached");
  } else if (!response.headers.get("x-robots-tag")?.includes("noindex")) {
    fail("Analytics configuration must be marked noindex");
  } else {
    report.push(`✓ analytics runtime configuration (${measurementId ? "configured" : "disabled"})`);
  }
} catch (error) {
  fail(`Analytics configuration: ${error instanceof Error ? error.message : String(error)}`);
}

try {
  const { response, html } = await fetchPage("/sitemap.xml");
  const urls = [...html.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)].map((match) => match[1].trim());
  if (!response.ok || !/<urlset\b/i.test(html)) fail("sitemap.xml must return a valid urlset");
  if (new Set(urls).size !== urls.length) fail("sitemap.xml contains duplicate URLs");
  for (const value of urls) {
    const url = new URL(value);
    if (url.origin !== canonicalOrigin || url.protocol !== "https:" && url.hostname !== "localhost") fail(`Sitemap URL is not canonical HTTPS: ${value}`);
    if (/\/(?:login|register|terms|privacy|cookies|admin|vendor|account|payment)(?:\/|$)/i.test(url.pathname)) fail(`Sitemap contains a private or excluded route: ${value}`);
    if (url.search) fail(`Sitemap contains a query URL: ${value}`);
  }
  if (response.ok) report.push(`✓ sitemap.xml (${urls.length} canonical URLs)`);
} catch (error) {
  fail(`sitemap.xml: ${error instanceof Error ? error.message : String(error)}`);
}

try {
  const { response, html } = await fetchPage("/not-a-real-seo-route");
  const robots = oneMatch(html, /<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["']([^"']*)["'])[^>]*>/gi);
  if (response.status !== 404) fail(`Unknown route must return HTTP 404, got ${response.status}`);
  else if (!robots.some((tag) => /\bnoindex\b/i.test(tag[1]))) fail("Unknown route must include a noindex directive");
  else report.push("✓ unknown route returns HTTP 404");
} catch (error) {
  fail(`404 route: ${error instanceof Error ? error.message : String(error)}`);
}

console.log("SEO AUDIT");
console.log("──────────────────────────────");
console.log(report.join("\n"));
if (failures.length) {
  console.error(`\n${failures.length} SEO audit failure(s).`);
  process.exitCode = 1;
} else {
  console.log("\nAll runtime SEO checks passed.");
}
