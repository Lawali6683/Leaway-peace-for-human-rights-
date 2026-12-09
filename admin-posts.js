import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
import { imageField } from "./upload.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KIND = { support: "Support given", event: "Event or meeting", award: "Award or certificate" };
const thumbs = p => { const t = (p.images || []).slice(0, 5).map(u => `<img class="th1" src="${esc(u)}" alt="" loading="lazy">`); if (p.video_id) t.push(`<img class="th1" src="https://i.ytimg.com/vi/${esc(p.video_id)}/hqdefault.jpg" alt="Video" loading="lazy">`); return t.length ? `<div class="thr">${t.join("")}</div>` : "" };
const ytId = u => { const m = String(u || "").match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : "" };

function panel() {
  A.innerHTML = `<h1>Posts</h1><p>Add support stories, events and awards. They show on the home page with the time they were posted.</p>
<form id="f"><label class="fld">Type<select id="k"><option value="support">Support given</option><option value="event">Event or meeting</option><option value="award">Award or certificate</option></select></label>
<label class="fld">Title<input id="t" required maxlength="150"></label>
<label class="fld">Text (optional)<textarea id="b" rows="4"></textarea></label>
<label class="fld">Event date (optional)<input id="d" type="date"></label>
<label class="fld">How many people were helped? (optional, for support posts)<input id="pp" type="number" min="0" step="1"></label>
<div id="im"></div>
<label class="fld">YouTube link (optional)<input id="yt" type="url" placeholder="https://youtu.be/..."></label>
<button class="go" type="submit" id="sb">Publish</button><p class="er" id="er"></p></form>
<h2>Published</h2><div class="bt"><select id="fk"><option value="">All types</option><option value="support">Support given</option><option value="event">Events</option><option value="award">Awards</option></select><button id="lo">Log out</button></div><div id="ls"></div>`;
  const im = imageField($("#im"));
  const list = async () => {
    const k = $("#fk").value;
    let q = supabase.from("posts").select("*").order("created_at", { ascending: false }).limit(100);
    if (k) q = q.eq("kind", k);
    const r = await q;
    if (r.error) { $("#ls").innerHTML = `<p class="er">Could not load posts: ${esc(r.error.message)}</p>`; return }
    $("#ls").innerHTML = (r.data || []).map(p => `<div class="rq g"><b>${esc(p.title)}</b><p>${KIND[p.kind]} | ${new Date(p.created_at).toLocaleString("en-GB")}<br>${(p.images || []).length} photo(s)${p.video_id ? " | 1 video" : ""}</p>${thumbs(p)}<button data-id="${p.id}">Delete</button></div>`).join("") || "<p>Nothing posted yet.</p>";
    document.querySelectorAll("[data-id]").forEach(b => b.onclick = async () => {
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; return }
      const x = await supabase.from("posts").delete().eq("id", b.dataset.id);
      if (x.error) b.textContent = "Failed"; else list();
    });
  };
  $("#f").onsubmit = async ev => {
    ev.preventDefault();
    const er = $("#er"), sb = $("#sb");
    const body = $("#b").value.trim(), yv = $("#yt").value.trim(), vid = ytId(yv);
    if (yv && !vid) return er.textContent = "That YouTube link is not valid.";
    sb.disabled = true; er.textContent = "Uploading...";
    try {
      const images = await im.get();
      if (!images.length && !vid && !body) { sb.disabled = false; return er.textContent = "Add a photo, a video or some text." }
      const r = await supabase.from("posts").insert({ kind: $("#k").value, title: $("#t").value.trim(), body: body || null, images, video_id: vid || null, event_date: $("#d").value || null, people: $("#pp").value ? parseInt($("#pp").value, 10) : null });
      if (r.error) throw r.error;
      $("#f").reset(); im.clear(); er.textContent = "Published.";
      list();
    } catch (z) { er.textContent = "Could not publish. " + (z.message || "") }
    sb.disabled = false;
  };
  $("#fk").onchange = list; $("#lo").onclick = logout;
  list();
}
gate(A, panel);
