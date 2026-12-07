const A = document.querySelector("#app");
const raw = new URLSearchParams(location.search).get("code") || "";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function ask(msg) {
  A.innerHTML = `<h1>Verify a certificate</h1><p>Enter the certificate code. It starts with LP-.</p><label class="fld">Certificate code<input id="cd" value="${esc(raw.replace(/[^A-Za-z0-9-]/g, ""))}"></label><button class="go" id="go">Verify</button><p class="er">${msg || ""}</p>`;
  document.querySelector("#go").onclick = () => { const v = document.querySelector("#cd").value.trim().toUpperCase(); if (v) location.search = "?code=" + encodeURIComponent(v) };
}
async function run() {
  if (!raw) return ask();
  A.innerHTML = "<p>Checking the certificate...</p>";
  let r, d;
  try { r = await fetch("/api/cert?code=" + encodeURIComponent(raw.toUpperCase())); d = await r.json() } catch (z) { return ask("Could not reach the server. Please try again.") }
  if (!r.ok) return ask(r.status === 404 ? "No certificate was found for this code." : "This code could not be checked.");
  A.innerHTML = `<div class="win y"><h2>\u2714\uFE0F Verified certificate</h2><p>${esc(d.name)} completed the free course with ${d.pct}%.</p></div><canvas id="cv"></canvas><button class="go" id="dl">Download image (PNG)</button><p class="nt">This certificate shows course completion only. It is not proof of LPFHRA membership.</p>`;
  const c = document.querySelector("#cv");
  await drawCert(c, { name: d.name, pct: d.pct, end: Date.parse(d.completed_at), lang: d.lang, code: d.code, online: true });
  document.querySelector("#dl").onclick = () => c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "LPFHRA-certificate.png"; a.click() });
}
run();
