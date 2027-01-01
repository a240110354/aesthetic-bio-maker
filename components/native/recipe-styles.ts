// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
export const recipeStyles: string = ":root{--background:#fff1f6;--surface:#ffffff;--text:#43142e;--accent:#c81e5e;--secondary:#2a7d6f;--line:#f0d3e0;--radius-frame:14px;--radius-control:8px}body{background:var(--background);color:var(--text);font-family:'Atkinson Hyperlegible','Segoe UI',sans-serif;font-size:17px;line-height:1.6}h1,h2,h3{font-family:'Fredoka','Trebuchet MS',sans-serif;font-weight:600;letter-spacing:-0.01em}a{color:#8f1040;text-decoration-thickness:1px;text-underline-offset:3px}.ss-primary{background:var(--accent);color:#fff}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid var(--accent);outline-offset:2px}footer a,footer .ss-footer-note{color:#43142e}";
