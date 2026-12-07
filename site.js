(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const api = async (t, p) => { try { const r = await fetch("/api/public?type=" + t + (p || "")); return r.ok ? await r.json() : [] } catch (e) { return [] } };
  const when = t => new Date(t).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
  const ago = t => { const s = (Date.now() - new Date(t)) / 1000; if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago"; if (s < 86400) return Math.floor(s / 3600) + " h ago"; if (s < 2592000) return Math.floor(s / 86400) + " days ago"; if (s < 31536000) return Math.floor(s / 2592000) + " months ago"; return Math.floor(s / 31536000) + " years ago" };
  const naira = n => "\u20A6" + Number(n).toLocaleString("en-NG", { maximumFractionDigits: 2 });
  const TABS = [["", "All"], ["week", "This week"], ["month", "This month"], ["year", "This year"]];
  const from = p => { if (!p) return ""; const d = new Date(); if (p === "week") d.setDate(d.getDate() - 7); else if (p === "month") d.setMonth(d.getMonth() - 1); else d.setFullYear(d.getFullYear() - 1); return d.toISOString().slice(0, 10) };
  const tabs = (el, cur, fn) => { el.innerHTML = TABS.map(t => `<button type="button" class="${t[0] === cur ? "on" : ""}" data-p="${t[0]}">${t[1]}</button>`).join(""); el.querySelectorAll("button").forEach(b => b.onclick = () => fn(b.dataset.p)) };
  const LBL = { support: "Support", event: "Event", award: "Award" };

  const media = p => {
    let h = ""; const im = p.images || [];
    if (im.length) h += `<div class="fr">${im.map(u => `<div class="sl" style="--i:url(${esc(u)})"><img loading="lazy" decoding="async" src="${esc(u)}" alt="${esc(p.title)}"></div>`).join("")}</div>`;
    if (p.video_id) h += `<div class="vid" data-v="${esc(p.video_id)}" style="--i:url(https://i.ytimg.com/vi/${esc(p.video_id)}/hqdefault.jpg)"><button class="pl" type="button" aria-label="Play video">\u25B6</button></div>`;
    return h;
  };
  const card = (p, i) => `<article class="pc pc${i % 6}">${media(p) ? `<div class="md">${media(p)}</div>` : ""}<div class="tb"><span class="tg">${LBL[p.kind]}</span><h3>${esc(p.title)}</h3>${p.body ? `<p>${esc(p.body).replace(/\n/g, "<br>")}</p>` : ""}<time>${p.event_date ? "Event date: " + new Date(p.event_date).toLocaleDateString("en-GB", { dateStyle: "long" }) + " | " : ""}Posted ${when(p.created_at)} (${ago(p.created_at)})</time></div></article>`;

  const feeds = {};
  async function loadKind(k, period) {
    const f = feeds[k] = feeds[k] || { period: "", n: 6, data: [] };
    f.period = period; f.n = 6;
    f.data = await api("posts", "&kind=" + k + (from(period) ? "&from=" + from(period) : "") + "&limit=100");
    drawKind(k);
  }
  function drawKind(k) {
    const f = feeds[k], sec = $("#s-" + k);
    if (!f.data.length && !f.period) { sec.hidden = true; return }
    sec.hidden = false;
    tabs(sec.querySelector(".tabs"), f.period, p => loadKind(k, p));
    sec.querySelector(".feed").innerHTML = f.data.slice(0, f.n).map(card).join("") || "<p>No posts in this period.</p>";
    const m = sec.querySelector(".more");
    m.hidden = f.data.length <= f.n;
    m.onclick = () => { f.n += 6; drawKind(k) };
  }

  let yt = null;
  const ytApi = () => yt || (yt = new Promise(r => { const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; window.onYouTubeIframeAPIReady = () => r(window.YT); document.head.appendChild(s) }));
  async function startVid(w) {
    w.innerHTML = `<div class="yp"></div><div class="vt"></div><div class="vb"></div><div class="vo"></div><div class="vc"><button type="button" class="pp" aria-label="Play or pause">\u23F8</button><button type="button" class="bg" aria-label="Enlarge">\u26F6</button></div>`;
    const Y = await ytApi();
    const pp = w.querySelector(".pp");
    const p = new Y.Player(w.querySelector(".yp"), { videoId: w.dataset.v, playerVars: { controls: 0, modestbranding: 1, rel: 0, fs: 0, iv_load_policy: 3, playsinline: 1, disablekb: 1, autoplay: 1 }, events: { onStateChange: e => { pp.textContent = e.data === 1 ? "\u23F8" : "\u25B6" } } });
    const tog = () => { if (p.getPlayerState && p.getPlayerState() === 1) p.pauseVideo(); else p.playVideo() };
    pp.onclick = tog; w.querySelector(".vo").onclick = tog;
    w.querySelector(".bg").onclick = () => { w.classList.toggle("big"); document.body.style.overflow = w.classList.contains("big") ? "hidden" : "" };
  }
  document.addEventListener("click", e => { const b = e.target.closest(".vid .pl"); if (b) startVid(b.parentElement) });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { const w = document.querySelector(".vid.big"); if (w) { w.classList.remove("big"); document.body.style.overflow = "" } } });

  let fin = [];
  function drawFin(period) {
    const inc = fin.filter(x => x.type === "income").reduce((a, x) => a + Number(x.amount), 0), out = fin.filter(x => x.type === "spending").reduce((a, x) => a + Number(x.amount), 0);
    $("#f-sum").innerHTML = `<div class="i">Received<b>${naira(inc)}</b></div><div class="o">Spent<b>${naira(out)}</b></div><div class="b">Balance now<b>${naira(inc - out)}</b></div>`;
    tabs($("#s-finance .tabs"), period, drawFin);
    const f = from(period), list = fin.filter(x => !f || x.entry_date >= f).slice(0, 30);
    $("#f-list").innerHTML = list.map(x => `<div class="fe ${x.type === "income" ? "i" : "o"}"><div><b>${x.type === "income" ? "\u2B07\uFE0F Received" : "\u2B06\uFE0F Spent"}: ${esc(x.title)}</b>${x.note ? `<p>${esc(x.note).replace(/\n/g, "<br>")}</p>` : ""}<time>${new Date(x.entry_date).toLocaleDateString("en-GB", { dateStyle: "long" })} | Recorded ${when(x.created_at)}</time></div><span class="a">${naira(x.amount)}</span></div>`).join("") || "<p>No records in this period.</p>";
  }

  async function init() {
    ["support", "event", "award"].forEach(k => loadKind(k, ""));
    const [pt, fi, ac] = await Promise.all([api("partners"), api("finance", "&limit=2000"), api("accounts")]);
    if (pt.length) { $("#s-partners").hidden = false; $("#f-partners").innerHTML = pt.map(p => { const t = `<img loading="lazy" src="${esc(p.logo_url)}" alt="${esc(p.name)}"><span>${esc(p.name)}</span>`; return /^https?:\/\//.test(p.link || "") ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${t}</a>` : `<a>${t}</a>` }).join("") }
    fin = fi;
    if (fi.length || ac.length) {
      $("#s-finance").hidden = false;
      if (fi.length) drawFin(""); else { $("#s-finance .tabs").hidden = true; $("#f-sum").hidden = true }
      $("#f-acc").innerHTML = ac.length ? `<h3>Where to send support</h3>${ac.map(a => `<div class="acc"><b>${esc(a.label)}</b>${esc(a.details).replace(/\n/g, "<br>")}</div>`).join("")}` : "";
    }
  }
  init();
})();
