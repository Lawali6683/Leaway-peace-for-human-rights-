import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KINDS = { case: "Case or legal matter", health: "Health or disease", safety: "Safety or security", other: "Other" };
let myCountry = null, myEmail = "", offices = [], token = "";

async function panel() {
  const s = await supabase.auth.getSession();
  token = s.data.session.access_token; myEmail = (s.data.session.user.email || "").toLowerCase();
  const me = await supabase.from("admins").select("country_code").eq("email", myEmail).single();
  myCountry = me.data && me.data.country_code;
  offices = (await supabase.from("offices").select("*")).data || [];
  listView();
}

async function listView() {
  A.innerHTML = `<h1>Member reports</h1><p>Reports sent by members. Reports from your region are marked. You can read other regions' reports, give advice, and call their admin. Reports are deleted after 2 weeks.</p><div class="bt"><select id="fs"><option value="">All</option><option value="new">New only</option><option value="mine">My region only</option></select><button id="lo">Log out</button></div><p id="ct" class="mk"></p><div id="ls"></div>`;
  const r = await supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(300);
  const rows = r.data || [];
  const show = () => {
    const f = $("#fs").value;
    const v = rows.filter(x => f === "new" ? x.status === "new" : f === "mine" ? (!myCountry || x.country_code === myCountry) : true);
    $("#ct").textContent = v.length + " reports";
    $("#ls").innerHTML = v.map(x => { const mine = !myCountry || x.country_code === myCountry; return `<div class="rq ${x.status === "new" ? "b" : "g"}"><b>${esc(x.title)}</b> <span class="mk">${mine ? "Your region" : "Other region: " + esc(x.country_code)}</span><p>${esc(KINDS[x.kind])} | from ${esc(x.member_name)} (${esc(x.member_code)})<br>${new Date(x.created_at).toLocaleString("en-GB")} | ${x.status === "new" ? "\u23F3 New" : "\u2705 Seen by " + esc(x.seen_by || "")}</p><button data-o="${x.id}">Open</button></div>` }).join("") || "<p>No reports.</p>";
    document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => detail(rows.find(x => x.id === b.dataset.o)));
  };
  show(); $("#fs").onchange = show; $("#lo").onclick = logout;
}

async function detail(x) {
  const mine = !myCountry || x.country_code === myCountry;
  const regional = offices.filter(o => o.country_code === x.country_code);
  A.innerHTML = `<button id="bk">\u2190 All reports</button><h1>${esc(x.title)}</h1><p><b>${esc(KINDS[x.kind])}</b> | ${mine ? "Your region" : "Other region: " + esc(x.country_code)}<br>From ${esc(x.member_name)} (${esc(x.member_code)})<br>${new Date(x.created_at).toLocaleString("en-GB")}</p>
${x.body ? `<div class="pt">${esc(x.body).replace(/\n/g, "<br>")}</div>` : ""}
${x.video_url ? `<p><a class="btn" href="${esc(x.video_url)}" target="_blank" rel="noopener">Open video link</a></p>` : ""}
<div id="fl"></div>
${!mine ? `<h3>Call the admin for ${esc(x.country_code)}</h3>${regional.map(o => `<div class="rq g"><b>${esc(o.title)}${o.name ? ": " + esc(o.name) : ""}</b><p>${esc(o.phone || "")}</p><div class="rw">${o.phone ? `<a class="btn cl" href="tel:${esc(o.phone.replace(/[^+0-9]/g, ""))}">Call</a>` : ""}${o.whatsapp ? `<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${esc(o.whatsapp.replace(/[^0-9]/g, ""))}">WhatsApp</a>` : ""}</div></div>`).join("") || "<p>No number saved for that region yet.</p>"}` : ""}
<h3>Advice and notes</h3><div id="nt"></div><form id="nf"><label class="fld">Add advice or a note<textarea id="nb" rows="3" required maxlength="2000"></textarea></label><button class="go" type="submit">Save note</button></form>
<div class="rw"><button id="sn">${x.status === "seen" ? "Already seen" : "Mark as seen"}</button><button id="dx">Delete report</button></div>`;
  $("#bk").onclick = listView;
  if ((x.files || []).length) {
    $("#fl").innerHTML = "<p>Loading files...</p>";
    const r = await fetch("/api/report?id=" + x.id, { headers: { Authorization: "Bearer " + token } });
    const d = r.ok ? await r.json() : { files: [] };
    $("#fl").innerHTML = d.files.map(f => /\.pdf$/.test(f.name) ? `<p><a class="btn" href="${esc(f.url)}" target="_blank" rel="noopener">Open PDF</a></p>` : `<a href="${esc(f.url)}" target="_blank" rel="noopener"><img src="${esc(f.url)}" alt="Report photo" style="max-width:100%;margin:8px 0;border-radius:8px"></a>`).join("") || "<p>Files could not be loaded.</p>";
  }
  const notes = async () => {
    const r = await supabase.from("report_notes").select("*").eq("report_id", x.id).order("created_at");
    $("#nt").innerHTML = (r.data || []).map(n => `<div class="rq g"><p>${esc(n.note).replace(/\n/g, "<br>")}</p><span class="mk">${esc(n.admin_email)} | ${new Date(n.created_at).toLocaleString("en-GB")}</span></div>`).join("") || "<p>No notes yet.</p>";
  };
  notes();
  $("#nf").onsubmit = async ev => { ev.preventDefault(); const r = await supabase.from("report_notes").insert({ report_id: x.id, admin_email: myEmail, note: $("#nb").value.trim() }); if (!r.error) { $("#nb").value = ""; notes() } };
  $("#sn").onclick = async () => { if (x.status === "seen") return; const r = await supabase.from("reports").update({ status: "seen", seen_by: myEmail, seen_at: new Date().toISOString() }).eq("id", x.id); if (!r.error) { x.status = "seen"; x.seen_by = myEmail; $("#sn").textContent = "Marked as seen" } };
  $("#dx").onclick = async () => {
    const b = $("#dx");
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; return }
    const r = await fetch("/api/report?id=" + x.id, { method: "DELETE", headers: { Authorization: "Bearer " + token } });
    if (r.ok) listView(); else b.textContent = "Failed";
  };
}
gate(A, panel);
