import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SCOPE = { state: m => m.country_code + "|" + m.state_code, country: m => m.country_code + "|*", global: () => "*|*" };
const LV = { state: "this state", country: "this country", global: "worldwide" };
const COLS = "id,full_name,code,position,status,country,country_code,state,state_code,email,photo_url,valid_until,created_at";
let token = "";

async function panel() {
  token = (await supabase.auth.getSession()).data.session.access_token;
  home();
}

function home() {
  A.innerHTML = `<h1>Positions</h1><p>Give, change, move or remove a member's position. When a member passes away, release their positions and give them to someone else. The ID card updates by itself and you can email the new documents to the member.</p><label class="fld">Find a member by name or ID code<input id="q" placeholder="Type at least 2 letters"></label><div id="rs"></div><button id="lo">Log out</button>`;
  let tm;
  $("#q").oninput = () => { clearTimeout(tm); tm = setTimeout(find, 350) };
  $("#lo").onclick = logout;
}

async function search(q) {
  const s = q.replace(/[^\p{L}\p{N} /-]/gu, "").trim();
  if (s.length < 2) return [];
  const r = await supabase.from("members").select(COLS).or(`full_name.ilike.%${s}%,code.ilike.%${s}%`).limit(20);
  return r.data || [];
}

async function find() {
  const rows = await search($("#q").value);
  $("#rs").innerHTML = rows.map(m => `<div class="rq ${m.status === "active" ? "g" : "b"}"><b>${esc(m.full_name)}</b> <span class="mk">${esc(m.status)}</span><p>${esc(m.code)}<br>${esc(m.position || "No position")} | ${esc(m.state)}, ${esc(m.country)}</p><button data-o="${m.id}">Open</button></div>`).join("") || "<p>No members found.</p>";
  document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => detail(b.dataset.o));
}

async function refreshText(id) {
  const r = await supabase.from("member_positions").select("position").eq("member_id", id).order("created_at");
  const t = (r.data || []).map(x => x.position).join(" / ");
  await supabase.from("members").update({ position: t || null }).eq("id", id);
}

const b64 = bl => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(bl) });

async function detail(id, msg) {
  const mr = await supabase.from("members").select(COLS).eq("id", id).single();
  const m = mr.data;
  if (!m) return home();
  const pr = await supabase.from("member_positions").select("*").eq("member_id", id).order("created_at");
  const ps = pr.data || [];
  A.innerHTML = `<button id="bk">\u2190 Search</button><h1>${esc(m.full_name)}</h1><p>${esc(m.code)} | <b>${esc(m.status)}</b><br>${esc(m.state)}, ${esc(m.country)}</p>${msg ? `<p class="nt">${msg}</p>` : ""}
<h2>Positions now</h2>${ps.map(p => `<div class="rq g"><b>${esc(p.position)}</b><p>Held for: ${esc(p.level === "state" ? p.scope_key.replace("|", " / ") : p.level === "country" ? p.scope_key.split("|")[0] + " (whole country)" : "worldwide")}</p><div class="rw"><button data-mv="${p.id}">Give to another member</button><button data-rm="${p.id}">Remove</button></div><div id="mv-${p.id}"></div></div>`).join("") || "<p>This member has no position.</p>"}
<h2>Add a position</h2>
<form id="f"><label class="fld">Position<input id="po" required maxlength="60" placeholder="e.g. Secretary"></label><label class="fld">Only one person can hold it in<select id="lv"><option value="state">This member's state</option><option value="country">This member's country</option><option value="global">The whole world</option></select></label><button class="go" type="submit">Add position</button></form>
<div id="cf"></div>
<h2>Update documents</h2><p class="sub">After a change, email the member the new ID card and certificate. Anyone checking the card online already sees the new position.</p>
<div class="rw"><button id="em">Email new documents to the member</button><a class="btn" href="/id?code=${encodeURIComponent(m.code)}" target="_blank" rel="noopener">Open ID card page</a></div><p class="er" id="er"></p>
<h2>If the member has passed away</h2><p class="sub">This removes all their positions so you can give them to others, and marks the membership as ended.</p><button id="dd">Member has passed away</button>`;
  $("#bk").onclick = home;
  $("#f").onsubmit = async ev => {
    ev.preventDefault();
    const pos = $("#po").value.trim(), lv = $("#lv").value, scope = SCOPE[lv](m);
    const r = await supabase.from("member_positions").insert({ member_id: id, position: pos, scope_key: scope, level: lv });
    if (!r.error) { await refreshText(id); return detail(id, "Position added.") }
    const h = await supabase.from("member_positions").select("id,member_id,position,members(full_name,code)").eq("scope_key", scope).ilike("position", pos.replace(/[%_]/g, ""));
    const o = h.data && h.data[0];
    if (!o) return $("#cf").innerHTML = `<p class="er">Could not add. ${esc(r.error.message)}</p>`;
    $("#cf").innerHTML = `<div class="rq b"><p><b>${esc(o.position)}</b> is already held in ${LV[lv]} by <b>${esc(o.members.full_name)}</b> (${esc(o.members.code)}).</p><button id="tk">Move it to ${esc(m.full_name)}</button></div>`;
    $("#tk").onclick = async () => {
      const u = await supabase.from("member_positions").update({ member_id: id }).eq("id", o.id);
      if (u.error) return $("#cf").innerHTML = '<p class="er">Could not move it.</p>';
      await refreshText(o.member_id); await refreshText(id); detail(id, "Position moved. Now email the new documents to both members.");
    };
  };
  document.querySelectorAll("[data-rm]").forEach(b => b.onclick = async () => {
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to remove"; return }
    const x = await supabase.from("member_positions").delete().eq("id", b.dataset.rm);
    if (x.error) b.textContent = "Failed"; else { await refreshText(id); detail(id, "Position removed.") }
  });
  document.querySelectorAll("[data-mv]").forEach(b => b.onclick = () => {
    const box = $("#mv-" + b.dataset.mv);
    box.innerHTML = `<label class="fld">Find the new holder<input placeholder="Name or ID code"></label><div></div>`;
    let tm; const inp = box.querySelector("input"), out = box.querySelector("div");
    inp.oninput = () => { clearTimeout(tm); tm = setTimeout(async () => {
      const rows = (await search(inp.value)).filter(x => x.id !== id);
      out.innerHTML = rows.map(x => `<button data-to="${x.id}">${esc(x.full_name)} (${esc(x.code)})</button>`).join("") || "<p>No members found.</p>";
      out.querySelectorAll("[data-to]").forEach(t => t.onclick = async () => {
        const u = await supabase.from("member_positions").update({ member_id: t.dataset.to }).eq("id", b.dataset.mv);
        if (u.error) return out.innerHTML = '<p class="er">Could not move it.</p>';
        await refreshText(id); await refreshText(t.dataset.to);
        detail(id, "Position given to the other member. Open that member and email them the new documents.");
      });
    }, 350) };
  });
  $("#dd").onclick = async () => {
    const b = $("#dd");
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to confirm"; return }
    const names = ps.map(p => p.position).join(", ");
    const x = await supabase.from("member_positions").delete().eq("member_id", id);
    if (x.error) return b.textContent = "Failed";
    await supabase.from("members").update({ status: "deceased", position: null }).eq("id", id);
    detail(id, names ? "Marked as passed away. These positions are now free: " + esc(names) + ". Open another member to give them." : "Marked as passed away.");
  };
  $("#em").onclick = async () => {
    const er = $("#er"); er.textContent = "Making the documents...";
    try {
      const fresh = (await supabase.from("members").select(COLS).eq("id", id).single()).data;
      const valid = fresh.status === "active" ? fresh.valid_until : null;
      const f = document.createElement("canvas"), bk = document.createElement("canvas"), c = document.createElement("canvas");
      await drawId(f, bk, { name: fresh.full_name, code: fresh.code, position: fresh.position, photo: fresh.photo_url, valid });
      await drawMemCert(c, { name: fresh.full_name, code: fresh.code, position: fresh.position, valid, date: fresh.created_at });
      const files = [{ name: "LPFHRA-ID-card.pdf", content: await b64(makePdf([f, bk], 430)) }, { name: "LPFHRA-certificate.pdf", content: await b64(makePdf([c], 600)) }];
      const r = await fetch("/api/email", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ action: "adminDocs", code: fresh.code, files, note: "Your position in LPFHRA has been updated: " + (fresh.position || "Member") + "." }) });
      const d = await r.json();
      er.textContent = r.ok ? "Sent to " + fresh.email + "." : (d.error || "Could not send.");
    } catch (z) { er.textContent = "Could not make or send the documents." }
  };
}
gate(A, panel);
