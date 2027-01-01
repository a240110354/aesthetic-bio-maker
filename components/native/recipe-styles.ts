// The site's own visual recipe (soft-zine sticker): blush paper, deep berry ink,
// one raspberry accent, calm teal for confirmations, rounded display type.
// The tokens and base rules the design stage wrote are kept; the palette is
// completed so every component on the site paints from the same names.
// Pure CSS only: no fetch, no script, no geometry (geometry is app/frame.css).
export const recipeStyles = `:root{
  --background:#fff1f6;
  --surface:#ffffff;
  --surface-alt:#ffe9f0;
  --text:#43142e;
  --text-muted:#7a4a63;
  --accent:#c81e5e;
  --accent-ink:#8f1040;
  --on-accent:#ffffff;
  --accent-soft:#fbdce9;
  --accent-line:#f0d3e0;
  --secondary:#2a7d6f;
  --secondary-ink:#1f5d52;
  --secondary-soft:#ddf0eb;
  --secondary-line:#b7ddd5;
  --ok:#2a7d6f;
  --warn:#8a5a00;
  --bad:#b3263f;
  --line:#f0d3e0;
  --radius:14px;
  --radius-frame:14px;
  --radius-control:8px;
  --shadow-soft:0 10px 30px rgba(67,20,46,0.08),0 2px 6px rgba(67,20,46,0.05);
  --motion-fast:120ms;
  --motion-med:280ms;
  --ease:cubic-bezier(0.3,0,0.2,1);
}
body{
  background:var(--background);
  color:var(--text);
  font-family:'Atkinson Hyperlegible','Segoe UI',sans-serif;
  font-size:17px;
  line-height:1.6;
}
h1,h2,h3{
  font-family:'Fredoka','Trebuchet MS',sans-serif;
  font-weight:600;
  letter-spacing:-0.01em;
}
a{
  color:#8f1040;
  text-decoration-thickness:1px;
  text-underline-offset:3px;
}
.ss-primary{background:var(--accent);color:var(--on-accent)}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible,[tabindex]:focus-visible{
  outline:3px solid var(--accent);
  outline-offset:2px;
}
footer a,footer .ss-footer-note{color:#43142e}`;
