import { checkDatabaseConnection } from "@/db/health";
import { logger } from "@/shared/logger";

export const dynamic = "force-dynamic";

const GLOBAL_STYLES = `
  * { box-sizing: border-box; }
  @font-face { font-family: "Plus Jakarta Sans"; font-style: normal; font-weight: 400 800; font-display: swap; src: url("/fonts/plus-jakarta-sans.woff2") format("woff2"); }
  body { margin: 0; min-height: 100vh; background: #FBFAF4; color: #10231A; font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif; font-feature-settings: "ss01", "cv11"; -webkit-tap-highlight-color: transparent; }
  main { position: relative; min-height: 100vh; overflow: hidden; padding: 80px 16px; }

  /* Ambient Background Glows */
  .glow-left, .glow-right { position: absolute; pointer-events: none; border-radius: 9999px; filter: blur(48px); }
  .glow-left { top: 40px; left: -128px; height: 320px; width: 320px; background: rgba(174, 217, 189, .6); }
  .glow-right { top: 160px; right: -96px; height: 288px; width: 288px; background: rgba(255, 231, 204, .7); }

  .content { position: relative; z-index: 10; display: flex; width: 100%; max-width: 1152px; flex-direction: column; align-items: center; margin: 0 auto; text-align: center; }

  /* Logo */
  .logo-link { display: inline-block; text-decoration: none; transition: transform 0.2s ease; }
  .logo-link:hover { transform: scale(1.05); }
  .logo { display: inline-flex; align-items: center; gap: 8px; }
  .logo-mark { position: relative; height: 36px; width: 32px; flex: none; }
  .logo-mark img { height: 100%; width: 100%; object-fit: contain; }
  .wordmark { line-height: 1; }
  .wordmark span { font-size: 19px; font-weight: 800; letter-spacing: -.025em; }
  .wordmark .nourish { color: #0A4D27; }
  .wordmark .go { color: #F28C28; }

  /* Typography Scales */
  .status { margin: 40px 0 0; color: #0A4D27; font-size: 12px; font-weight: 800; letter-spacing: .3em; text-transform: uppercase; }
  h1 { margin: 16px 0 0; color: #10231A; font-size: 3rem; font-weight: 800; letter-spacing: -.025em; line-height: 1.1; }
  .description { max-width: 576px; margin: 24px auto 0; color: #737373; font-size: 16px; line-height: 1.625; }

  /* Responsive Typography (Matches Tailwind 5xl -> 6xl -> 7xl) */
  @media (min-width: 640px) { h1 { font-size: 3.75rem; } .description { font-size: 18px; } }
  @media (min-width: 1024px) { h1 { font-size: 4.5rem; } }

  /* Highlight SVG */
  .highlight { position: relative; display: inline-block; margin: 0 12px; }
  .highlight svg { position: absolute; bottom: -4px; left: 0; width: 100%; }
  .highlight path { fill: none; stroke: #F28C28; stroke-width: 7; stroke-linecap: round; }

  /* Actions & Buttons */
  .actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; margin-top: 40px; width: 100%; }
  .button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid #d6d3d1; border-radius: 9999px; background: #fff; padding: 14px 28px; color: #10231A; font-size: 14px; font-weight: 800; text-decoration: none; transition: all .2s ease; }
  .button:hover { border-color: #10231A; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
  .button-primary { border-color: #0B5E2E; background: #0B5E2E; color: #fff; }
  .button-primary:hover { background: #0A4D27; border-color: #0A4D27; }
  .button svg { height: 16px; width: 16px; }

  @media (max-width: 639px) { .actions { flex-direction: column; } .button { width: min(100%, 280px); } }
`;

function buildHealthPageHtml(ready: boolean) {
  const status = ready ? "200 · all systems ready" : "503 · service unavailable";
  const title = ready
    ? `Everything’s <span class="highlight">crispy<svg viewBox="0 0 160 14" aria-hidden="true"><path d="M4 10 C 50 2, 110 2, 156 8"></path></svg></span>.`
    : `Taking a little <span class="highlight">pause<svg viewBox="0 0 160 14" aria-hidden="true"><path d="M4 10 C 50 2, 110 2, 156 8"></path></svg></span>.`;
  const description = ready
    ? "Everything is running smoothly. Good food is ready to find a home."
    : "We can’t reach a service we need right now. Please try again in a little while.";

  return `<!DOCTYPE html>
<html lang="en-KE">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <meta name="theme-color" content="#FBFAF4" />
    <title>${ready ? "Service ready" : "Service unavailable"} — NourishGo</title>
    <link rel="icon" type="image/png" href="/images/favicon.png" />
    <link rel="apple-touch-icon" href="/images/favicon.png" />
    <style>${GLOBAL_STYLES}</style>
  </head>
  <body>
    <main>
      <div class="glow-left" aria-hidden="true"></div>
      <div class="glow-right" aria-hidden="true"></div>

      <section class="content">
        <a class="logo-link" href="/" aria-label="Home">
          <span class="logo">
            <span class="logo-mark"><img src="/images/logo.jpg" alt="NourishGo logo" /></span>
            <span class="wordmark"><span class="nourish">nourish</span><span class="go">go</span></span>
          </span>
        </a>

        <p id="health-status" class="status" role="status">${status}</p>
        <h1 id="health-title">${title}</h1>
        <p id="health-description" class="description">${description}</p>

        <div class="actions">
          <a class="button button-primary" href="/health">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 7v5h-5"></path><path d="M4 17v-5h5"></path><path d="M5.6 9A7 7 0 0 1 17 6l3 6"></path><path d="M18.4 15A7 7 0 0 1 7 18l-3-6"></path></svg>
            Check again
          </a>
          <a class="button" href="/">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"></path></svg>
            Back to home
          </a>
        </div>
      </section>
    </main>
    <script>
      let databaseReady = ${ready};
      const statusElement = document.getElementById("health-status");
      const titleElement = document.getElementById("health-title");
      const descriptionElement = document.getElementById("health-description");

      async function checkDatabaseStatus() {
        let nextReady = false;
        try {
          const response = await fetch("/api/health", { cache: "no-store" });
          const result = await response.json();
          nextReady = response.ok && result.ok === true;
        } catch {
          nextReady = false;
        }

        if (nextReady === databaseReady) return;
        databaseReady = nextReady;

        const status = nextReady ? "200 · all systems ready" : "503 · service unavailable";
        const title = nextReady
          ? 'Everything’s <span class="highlight">crispy<svg viewBox="0 0 160 14" aria-hidden="true"><path d="M4 10 C 50 2, 110 2, 156 8"></path></svg></span>.'
          : 'Taking a little <span class="highlight">pause<svg viewBox="0 0 160 14" aria-hidden="true"><path d="M4 10 C 50 2, 110 2, 156 8"></path></svg></span>.';
        statusElement.textContent = status;
        titleElement.innerHTML = title;
        descriptionElement.textContent = nextReady
          ? "Everything is running smoothly. Good food is ready to find a home."
          : "We can’t reach a service we need right now. Please try again in a little while.";
        document.title = nextReady ? "Service ready — NourishGo" : "Service unavailable — NourishGo";
        console[nextReady ? "info" : "warn"]("Health status changed", { database: nextReady ? "reachable" : "unreachable" });
      }

      checkDatabaseStatus();
      window.setInterval(checkDatabaseStatus, 15000);
    </script>
  </body>
</html>`;
}

export async function GET() {
  let ready = false;
  try {
    await checkDatabaseConnection();
    ready = true;
    logger.info("Health check completed", { database: "reachable" });
  } catch {
    ready = false;
    logger.warn("Health check completed", { database: "unreachable" });
  }

  return new Response(buildHealthPageHtml(ready), {
    status: ready ? 200 : 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}