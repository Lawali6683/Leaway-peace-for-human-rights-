const A = document.querySelector("#app");
const t = new URLSearchParams(location.search).get("t") || "";
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const n = v => Number(v).toLocaleString("en-NG", { maximumFractionDigits: 2 });
const when = s => new Date(s).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

function dist(x, u) {
  const im = (x.images || []).map(i => `<div class="sl" style="--i:url(${esc(i)})"><img loading="lazy" src="${esc(i)}" alt="Support given"></div>`).join("");
  return `<div class="rq g"><b>${n(x.quantity)} ${esc(u)} given out</b><p>${esc(when(x.created_at))}${x.note ? "<br>" + esc(x.note).replace(/\n/g, "<br>") : ""}</p>${im ? `<div class="fr">${im}</div>` : ""}${x.video_id ? `<div class="vid"><iframe style="pointer-events:auto" loading="lazy" src="https://www.youtube-nocookie.com/embed/${esc(x.video_id)}?rel=0&modestbranding=1&playsinline=1" allowfullscreen></iframe></div>` : ""}</div>`;
}

async function run() {
  if (!/^[A-Za-z0-9_-]{32}$/.test(t)) { A.innerHTML = "<h1>Your gifts</h1><p>This link is not complete. Please use the full link we sent you.</p>"; return }
  A.innerHTML = "<p>Loading...</p>";
  let r, d;
  try { r = await fetch("/api/donor?t=" + encodeURIComponent(t)); d = await r.json() } catch (z) { A.innerHTML = "<p>Could not reach the server. Please try again.</p>"; return }
  if (!r.ok) { A.innerHTML = `<h1>Your gifts</h1><p class="er">${esc(d.error || "Could not load.")}</p>`; return }
  const acc = d.accounts.length ? `<h2>How to send your gift</h2><p class="nt">Pay cash only into these accounts. We never ask for payment into a personal account.</p>${d.accounts.map(a => `<div class="acc"><b>${esc(a.label)}</b>${esc(a.details).replace(/\n/g, "<br>")}</div>`).join("")}<p>For items, message or call us on <a href="tel:+2348064885296">+234 806 488 5296</a>.</p>` : `<h2>How to send your gift</h2><p>Message or call us on <a href="tel:+2348064885296">+234 806 488 5296</a> and we will tell you how to send it.</p>`;
  const list = d.donations.map(x => {
    const pct = Math.round(x.used / Number(x.quantity) * 100);
    const u = x.unit || "units";
    return `<div class="rq g"><b>${esc(x.item)}</b><p>Received ${esc(when(x.created_at))}${x.note ? "<br>" + esc(x.note).replace(/\n/g, "<br>") : ""}</p><div class="sumr"><div class="b">Given<b>${n(x.quantity)}</b>${esc(u)}</div><div class="o">Used<b>${n(x.used)}</b>${esc(u)}</div><div class="i">Left<b>${n(x.remaining)}</b>${esc(u)}</div></div><div class="pb"><i style="width:${pct}%"></i></div>${x.distributions.length ? "<h3>How it was used</h3>" + x.distributions.map(y => dist(y, u)).join("") : "<p>It has not been given out yet. We will update this page.</p>"}</div>`;
  }).join("");
  A.innerHTML = `<div class="win y"><h2>Thank you, ${esc(d.name)}</h2><p>This private page shows what you gave and how it was used.</p></div><h2>Your gifts</h2>${list || "<p>No gifts have been recorded yet. When we receive your gift, it will appear here.</p>"}${acc}<p class="nt">Keep this link private. To protect the people we help, we do not show their names, and we may hide faces.</p>`;
}
run();
