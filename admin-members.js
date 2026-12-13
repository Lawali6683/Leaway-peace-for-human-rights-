import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const dmy = t => t ? new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
const b64 = bl => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(bl) });
const wait = ms => new Promise(r => setTimeout(r, ms));
const COLOR = { active: "#1f8a4c", pending: "#d9a400", suspended: "#c0392b", deceased: "#6b786f" };
const KINDS = {
  id: { label: "ID card", file: "ID-CARD", w: 153, n: 2, tall: true, photo: true, run: (c, m) => drawId(c[0], c[1], m) },
  cert: { label: "Certificate", file: "CERTIFICATE", w: 600, n: 1, run: (c, m) => drawMemCert(c[0], m) },
  agr: { label: "Agreement", file: "AGREEMENT", w: 420, n: 1, photo: true, run: (c, m) => drawAgreement(c[0], m) }
};
let rows = [];

const api = async (path, opt = {}) => {
  const s = await supabase.auth.getSession();
  const h = { ...(opt.headers || {}), Authorization: "Bearer " + s.data.session.access_token };
  if (opt.body) h["Content-Type"] = "application/json";
  const r = await fetch(path, { ...opt, headers: h });
  let d = {};
  try { d = await r.json() } catch (z) { }
  return { ok: r.ok, status: r.status, d };
};

const card = r => `<button class="am-card" data-id="${r.id}"><span class="am-av" style="--c:${COLOR[r.status] || "#0b4a2e"}"><i>${esc((r.full_name || "?").trim().charAt(0))}</i>${r.photo_url ? `<img src="${esc(r.photo_url)}" alt="" loading="lazy" onerror="this.remove()">` : ""}</span><span class="am-info"><b>${esc(r.full_name)}</b><small>${esc(r.code)}</small><small>${esc(r.email)}</small></span><span class="am-st st-${esc(r.status)}">${esc(r.status)}</span></button>`;

function sheet(id, reload) {
  let cur = rows.find(r => r.id === id);
  if (!cur) return;
  let cache = {}, tab = "id";
  const ov = document.createElement("div");
  ov.className = "am-sheet";
  document.body.appendChild(ov);
  document.body.style.overflow = "hidden";
  const close = () => { ov.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", key) };
  const key = e => { if (e.key === "Escape") close() };
  document.addEventListener("keydown", key);
  ov.onclick = e => { if (e.target === ov) close() };

  const mem = () => ({ name: cur.full_name, code: cur.code, position: cur.position, photo: cur.photo_url, valid: cur.status === "active" ? cur.valid_until : null, date: cur.approved_at || cur.created_at, email: cur.email });
  const who = () => String(cur.full_name || "member").toUpperCase().replace(/[^A-Z0-9]+/g, "-").slice(0, 60);
  const fname = k => who() + "-" + KINDS[k].file + ".pdf";

  const ensure = kind => cache[kind] || (cache[kind] = (async () => {
    const k = KINDS[kind], m = mem();
    const cs = Array.from({ length: k.n }, () => { const c = document.createElement("canvas"); c.className = "am-cv" + (k.tall ? " tall" : ""); return c });
    if (k.photo && m.photo && !(await mdImg(m.photo))) throw new Error("The member photo could not be loaded.");
    if (!(await mdImg(MD_IM + "ZezHyKS.png"))) throw new Error("The logo could not be loaded. Check the internet.");
    await Promise.race([k.run(cs, m), new Promise((_, no) => setTimeout(no, 45000, new Error("It took too long. Check the internet.")))]);
    return cs;
  })().catch(e => { delete cache[kind]; throw e }));

  const pdf = async kind => makePdf(await ensure(kind), KINDS[kind].w);
  const msg = (t, ok) => { const e = $("#msg"); if (e) { e.textContent = t; e.className = "er" + (ok ? " ok" : "") } };

  const draw = () => {
    const c = cur, st = esc(c.status);
    ov.innerHTML = `<div class="am-panel"><button class="am-x" id="x" aria-label="Close">\u274C</button>
<div class="am-head"><img class="am-ph" src="${esc(c.photo_url)}" alt="" onerror="this.style.visibility='hidden'"><div><h2>${esc(c.full_name)}</h2><p>${esc(c.code)}</p><p>${esc(c.position || "Member")}</p><p>${esc(c.state)}, ${esc(c.country)}</p><span class="am-st st-${st}">${st}</span></div></div>
${c.status !== "active" ? '<div class="am-acts"><button class="am-b" data-a="ok">Approve (2 years)</button></div>' : ""}
<div class="am-tabs">${Object.keys(KINDS).map(k => `<button class="am-tab${tab === k ? " on" : ""}" data-t="${k}">${KINDS[k].label}</button>`).join("")}<button class="am-tab${tab === "docs" ? " on" : ""}" data-t="docs">CV and documents</button></div>
<div class="am-view" id="vw"></div>
<div class="am-send" id="sd"><button class="am-b" id="dl">Download this PDF</button><button class="am-b o" id="da">Download all 3</button><button class="am-b" id="gm">Email in Gmail</button><button class="am-b o" id="sv">Send from server</button></div>
<p class="er" id="msg"></p>
<h3 class="am-h">Member details</h3>
<div class="am-facts">
<div class="am-f"><span>Phone</span><b>${esc(c.phone)}</b></div>
<div class="am-f w"><span>Email</span><b>${esc(c.email)}</b></div>
<div class="am-f w"><span>Address</span><b>${esc(c.address)}</b></div>
<div class="am-f"><span>Local government / city</span><b>${esc(c.lga || "-")}</b></div>
<div class="am-f"><span>Gender</span><b>${esc(c.gender || "-")}</b></div>
<div class="am-f"><span>Date of birth</span><b>${esc(c.dob ? dmy(c.dob) : "-")}</b></div>
<div class="am-f"><span>Registered</span><b>${esc(dmy(c.created_at))}</b></div>
<div class="am-f"><span>Card valid until</span><b>${esc(c.valid_until ? dmy(c.valid_until) : "Not approved yet")}</b></div>
</div>
${c.bio ? `<div class="am-about"><b>Biography</b>${esc(c.bio)}</div>` : ""}${c.education ? `<div class="am-about"><b>Education</b>${esc(c.education)}</div>` : ""}${c.experience ? `<div class="am-about"><b>Experience</b>${esc(c.experience)}</div>` : ""}
<h3 class="am-h">Manage</h3>
<div class="am-acts">
${c.status === "active" ? '<button class="am-b o" data-a="no">Suspend</button>' : ""}
<button class="am-b o" data-a="sc">Partners see contact: ${c.share_contact ? "ON" : "OFF"}</button>
<button class="am-b o" data-a="sd">Partners see documents: ${c.share_docs ? "ON" : "OFF"}</button>
<button class="am-b d" data-a="dead">Mark deceased</button>
<button class="am-b d" data-a="del">Delete</button>
</div></div>`;
    $("#x").onclick = close;
    ov.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tab = b.dataset.t; draw() });
    ov.querySelectorAll("[data-a]").forEach(b => b.onclick = () => act(b));
    $("#dl").onclick = download; $("#da").onclick = downloadAll; $("#gm").onclick = gmail; $("#sv").onclick = server;
    view();
  };

  const view = async () => {
    const vw = $("#vw"), mine = tab;
    $("#dl").hidden = tab === "docs";
    if (tab === "docs") return docsView(vw);
    vw.innerHTML = `<div class="am-wait"><span class="am-spin"></span> Preparing the ${KINDS[tab].label.toLowerCase()}...</div>`;
    try {
      const cs = await ensure(mine);
      if (tab === mine && $("#vw") === vw) vw.replaceChildren(...cs);
    } catch (z) {
      if (tab !== mine || $("#vw") !== vw) return;
      vw.innerHTML = `<p class="er">${esc(z.message || z)}</p><button class="am-b" id="rt">Try again</button>`;
      $("#rt").onclick = view;
    }
  };

  const docsView = vw => {
    vw.innerHTML = `<div class="am-docs"><button class="am-b o" data-f="documents">Documents</button><button class="am-b o" data-f="cv">CV</button><button class="am-b o" data-f="payment">Payment proof</button>${cur.docs_path ? '<button class="am-b o" data-f="all">Combined PDF uploaded at registration</button>' : ""}<div id="fl"></div></div>`;
    vw.querySelectorAll("[data-f]").forEach(b => b.onclick = async () => {
      const fl = $("#fl"), k = b.dataset.f;
      fl.innerHTML = '<div class="am-wait"><span class="am-spin"></span> Loading...</div>';
      const r = k === "all" ? await api("/api/docs?code=" + encodeURIComponent(cur.code)) : await api("/api/memberdoc?id=" + cur.id + "&kind=" + k);
      fl.innerHTML = r.ok && r.d.url ? `<a href="${esc(r.d.url)}" target="_blank" rel="noopener">Open ${esc(b.textContent)}</a>` : `<p class="er">${esc(r.d.error || "Not uploaded")}</p>`;
    });
  };

  const download = async () => {
    const b = $("#dl"); b.disabled = true; msg("");
    try { saveBlob(await pdf(tab), fname(tab)) } catch (z) { msg(z.message || String(z)) }
    b.disabled = false;
  };

  const all3 = async () => {
    const out = [];
    for (const k of Object.keys(KINDS)) out.push([fname(k), await pdf(k)]);
    return out;
  };

  const downloadAll = async () => {
    const b = $("#da"); b.disabled = true; msg("Preparing the 3 PDFs...");
    try { for (const p of await all3()) { saveBlob(p[1], p[0]); await wait(500) } msg("Done.", 1) } catch (z) { msg(z.message || String(z)) }
    b.disabled = false;
  };

  const payload = async () => { const out = []; for (const p of await all3()) out.push({ name: p[0], content: await b64(p[1]) }); return out };

  const gmail = async () => {
    const b = $("#gm"); b.disabled = true; msg("Preparing the email...");
    try {
      const r = await api("/api/links", { method: "POST", body: JSON.stringify({ code: cur.code, files: await payload() }) });
      if (!r.ok) throw new Error(r.d.error || "Could not prepare the links.");
      const label = { "ID-CARD": "ID card", CERTIFICATE: "Certificate", AGREEMENT: "Membership agreement" };
      const list = r.d.links.map(l => (Object.keys(label).filter(k => l.name.includes(k)).map(k => label[k])[0] || "Document") + ":\n" + l.url).join("\n\n");
      const body = "Dear " + cur.full_name + ",\n\nYour LPFHRA documents are ready. Open each link to download your PDF. The links work for 7 days.\n\n" + list + "\n\nMember code: " + cur.code + "\n\nLPFHRA - Justice, Peace, Human Rights for All";
      const to = r.d.email || cur.email;
      location.href = "mailto:" + to + "?subject=" + encodeURIComponent("LPFHRA member documents: " + cur.full_name + " (" + cur.code + ")") + "&body=" + encodeURIComponent(body);
      msg("Your email app was opened for " + to + ".", 1);
    } catch (z) { msg(z.message || String(z)) }
    b.disabled = false;
  };

  const server = async () => {
    const b = $("#sv"); b.disabled = true; msg("Sending to " + cur.email + "...");
    try {
      const r = await api("/api/email", { method: "POST", body: JSON.stringify({ action: "adminDocs", code: cur.code, files: await payload() }) });
      msg(r.ok ? "Sent to " + cur.email + ". Please ask the member to check the spam folder too." : (r.d.error || "Could not send.") + (r.d.detail ? " (" + r.d.detail + ")" : ""), r.ok);
    } catch (z) { msg(z.message || String(z)) }
    b.disabled = false;
  };

  const act = async b => {
    const a = b.dataset.a;
    if ((a === "del" || a === "dead") && b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to confirm"; return }
    b.disabled = true;
    let res;
    if (a === "del") res = await supabase.from("members").delete().eq("id", cur.id);
    else if (a === "sc") res = await supabase.from("members").update({ share_contact: !cur.share_contact }).eq("id", cur.id);
    else if (a === "sd") res = await supabase.from("members").update({ share_docs: !cur.share_docs }).eq("id", cur.id);
    else if (a === "ok") { const v = new Date(); v.setFullYear(v.getFullYear() + 2); res = await supabase.from("members").update({ status: "active", approved_at: new Date().toISOString(), valid_until: v.toISOString().slice(0, 10) }).eq("id", cur.id) }
    else res = await supabase.from("members").update({ status: a === "no" ? "suspended" : "deceased" }).eq("id", cur.id);
    if (res.error) { b.disabled = false; return msg("Failed: " + res.error.message) }
    if (a === "del") { close(); return reload() }
    await reload();
    cur = rows.find(r => r.id === id) || cur;
    cache = {};
    draw();
    msg("Saved.", 1);
  };

  draw();
}

async function panel() {
  A.innerHTML = `<div class="am-top"><h1>Members</h1><button class="am-out" id="lo">Log out</button></div>
<div class="am-bar"><input id="q" placeholder="Search name, code, phone or email"><select id="sf"><option value="">All</option><option>pending</option><option>active</option><option>suspended</option><option>deceased</option></select></div>
<p class="am-ct" id="ct"></p><div class="am-grid" id="gr"></div>
<details class="am-msg"><summary>Message members</summary><label class="fld">Subject<input id="ms"></label><label class="fld">Message<textarea id="mb" rows="5"></textarea></label><label class="ck"><input id="ma" type="checkbox" checked> Active members only</label><button class="go" id="mx">Send to members</button><p class="er" id="mr"></p></details>`;
  const show = () => {
    const q = $("#q").value.trim().toLowerCase(), s = $("#sf").value;
    const v = rows.filter(r => (!s || r.status === s) && (!q || (r.full_name + r.code + r.phone + r.email).toLowerCase().includes(q)));
    $("#ct").textContent = v.length + " of " + rows.length + " members";
    $("#gr").innerHTML = v.map(card).join("") || "<p>No members found.</p>";
    document.querySelectorAll(".am-card").forEach(b => b.onclick = () => sheet(b.dataset.id, load));
  };
  const load = async () => {
    const r = await supabase.from("members").select("*").order("created_at", { ascending: false }).limit(500);
    rows = r.data || [];
    show();
  };
  await load();
  $("#q").oninput = show; $("#sf").onchange = show; $("#lo").onclick = logout;
  $("#mx").onclick = async () => {
    const bt = $("#mx"), mr = $("#mr");
    if (bt.dataset.sure !== "1") { bt.dataset.sure = "1"; bt.textContent = "Tap again to send"; return }
    bt.dataset.sure = ""; bt.textContent = "Send to members"; mr.textContent = "Sending...";
    const r = await api("/api/email", { method: "POST", body: JSON.stringify({ action: "broadcast", subject: $("#ms").value, message: $("#mb").value, activeOnly: $("#ma").checked }) });
    mr.textContent = r.ok ? "Sent to " + r.d.sent + " of " + r.d.total + " members." : (r.d.error || "Could not send.");
  };
}

gate(A, panel);
