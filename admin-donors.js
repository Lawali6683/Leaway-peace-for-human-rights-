import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
import { imageField } from "./upload.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = v => Number(v).toLocaleString("en-NG", { maximumFractionDigits: 2 });
const ytId = u => { const m = String(u || "").match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : "" };
const sure = (b, fn) => async () => { if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; return } await fn() };

async function listView() {
  A.innerHTML = `<h1>Donors</h1><p>Donors register on the website. Open a donor to record what they gave and how it was used.</p><div class="bt"><input id="q" placeholder="Search name or email"><button id="lo">Log out</button></div><p id="ct" class="mk"></p><div id="ls"></div>`;
  const r = await supabase.from("donors").select("*").order("created_at", { ascending: false }).limit(500);
  const rows = r.data || [];
  const show = () => {
    const q = $("#q").value.trim().toLowerCase();
    const v = rows.filter(d => !q || (d.name + d.email).toLowerCase().includes(q));
    $("#ct").textContent = v.length + " of " + rows.length + " donors";
    $("#ls").innerHTML = v.map(d => `<div class="rq g"><b>${esc(d.name)}</b> <span class="mk">${esc(d.type)}</span><p>${esc(d.email)}${d.phone ? " | " + esc(d.phone) : ""}${d.country ? " | " + esc(d.country) : ""}<br>Registered ${new Date(d.created_at).toLocaleString("en-GB")}${d.message ? "<br>" + esc(d.message) : ""}</p><div class="rw"><button data-o="${d.id}">Open</button><button data-l="${d.token}">Copy private link</button></div><button data-x="${d.id}">Delete donor</button></div>`).join("") || "<p>No donors yet.</p>";
    document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => detail(b.dataset.o));
    document.querySelectorAll("[data-l]").forEach(b => b.onclick = async () => { const l = location.origin + "/donor-view?t=" + b.dataset.l; try { await navigator.clipboard.writeText(l); b.textContent = "Copied" } catch (z) { prompt("Copy this link", l) } });
    document.querySelectorAll("[data-x]").forEach(b => b.onclick = sure(b, async () => { const x = await supabase.from("donors").delete().eq("id", b.dataset.x); if (x.error) b.textContent = "Failed"; else listView() }));
  };
  show(); $("#q").oninput = show; $("#lo").onclick = logout;
}

async function detail(id) {
  const dn = await supabase.from("donors").select("*").eq("id", id).single();
  const d = dn.data;
  if (!d) return listView();
  A.innerHTML = `<button id="bk">\u2190 All donors</button><h1>${esc(d.name)}</h1><p>${esc(d.email)}${d.phone ? " | " + esc(d.phone) : ""}</p>
<h2>Record a gift received</h2>
<form id="f"><label class="fld">Item<input id="it" required maxlength="120" placeholder="e.g. Shoes, Rice, Cash (Naira)"></label>
<label class="fld">Unit (optional)<input id="un" placeholder="pairs, bags, Naira"></label>
<label class="fld">Quantity<input id="qt" type="number" step="0.01" min="0.01" required></label>
<label class="fld">Note (optional)<textarea id="no" rows="2"></textarea></label>
<button class="go" type="submit">Save gift</button><p class="er" id="er"></p></form>
<h2>Gifts</h2><div id="gs"></div>`;
  $("#bk").onclick = listView;
  $("#f").onsubmit = async ev => {
    ev.preventDefault();
    const r = await supabase.from("donations").insert({ donor_id: id, item: $("#it").value.trim(), unit: $("#un").value.trim() || null, quantity: $("#qt").value, note: $("#no").value.trim() || null });
    $("#er").textContent = r.error ? "Could not save. " + r.error.message : "Saved.";
    if (!r.error) { $("#f").reset(); gifts() }
  };
  const gifts = async () => {
    const r = await supabase.from("donations").select("*, distributions(*)").eq("donor_id", id).order("created_at", { ascending: false });
    const rows = r.data || [], fields = {};
    $("#gs").innerHTML = rows.map(g => {
      const used = g.distributions.reduce((a, x) => a + Number(x.quantity), 0), left = Number(g.quantity) - used, u = esc(g.unit || "units");
      return `<div class="rq g"><b>${esc(g.item)}</b><p>Given ${num(g.quantity)} ${u} | Used ${num(used)} | <b>Left ${num(left)}</b><br>${new Date(g.created_at).toLocaleString("en-GB")}</p>
${g.distributions.map(x => `<div class="dr"><span>${num(x.quantity)} ${u} | ${new Date(x.created_at).toLocaleString("en-GB")}${x.images.length ? " | " + x.images.length + " photo(s)" : ""}${x.video_id ? " | video" : ""}</span><button data-dx="${x.id}">Delete</button></div>`).join("")}
${left > 0 ? `<details><summary>Record how some of it was used</summary><form data-d="${g.id}"><p class="nt">Do not show children's faces or names. Use photos that protect their identity.</p><label class="fld">Quantity used (up to ${num(left)})<input name="q" type="number" step="0.01" min="0.01" max="${left}" required></label><label class="fld">What happened<textarea name="n" rows="2"></textarea></label><label class="fld">How many people were helped? (optional)<input name="p" type="number" min="0" step="1"></label><div data-im="${g.id}"></div><label class="fld">YouTube link (optional)<input name="y" type="url"></label><button class="go" type="submit">Save</button><p class="er"></p></form></details>` : "<p>All of this gift has been used.</p>"}
<button data-gx="${g.id}">Delete gift</button></div>`;
    }).join("") || "<p>No gifts recorded yet.</p>";
    document.querySelectorAll("[data-im]").forEach(e => fields[e.dataset.im] = imageField(e));
    document.querySelectorAll("[data-d]").forEach(f => f.onsubmit = async ev => {
      ev.preventDefault();
      const er = f.querySelector(".er"), yv = f.y.value.trim(), vid = ytId(yv);
      if (yv && !vid) return er.textContent = "That YouTube link is not valid.";
      er.textContent = "Saving...";
      try {
        const images = await fields[f.dataset.d].get();
        const x = await supabase.from("distributions").insert({ donation_id: f.dataset.d, quantity: f.q.value, note: f.n.value.trim() || null, images, video_id: vid || null, people: f.p.value ? parseInt(f.p.value, 10) : null });
        if (x.error) throw x.error;
        gifts();
      } catch (z) { er.textContent = "Could not save. " + (z.message || "") }
    });
    document.querySelectorAll("[data-gx]").forEach(b => b.onclick = sure(b, async () => { const x = await supabase.from("donations").delete().eq("id", b.dataset.gx); if (x.error) b.textContent = "Failed"; else gifts() }));
    document.querySelectorAll("[data-dx]").forEach(b => b.onclick = sure(b, async () => { const x = await supabase.from("distributions").delete().eq("id", b.dataset.dx); if (x.error) b.textContent = "Failed"; else gifts() }));
  };
  gifts();
}
gate(A, listView);
