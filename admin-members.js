import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function panel() {
  A.innerHTML = `<h1>Members</h1><div class="bt"><input id="q" placeholder="Search name, code or phone"><select id="sf"><option value="">All</option><option>pending</option><option>active</option><option>suspended</option><option>deceased</option></select></div><button id="lo">Log out</button><p id="ct" class="mk"></p><div id="tb"></div>`;
  let rows = [];
  const show = () => {
    const q = $("#q").value.trim().toLowerCase(), s = $("#sf").value;
    const v = rows.filter(r => (!s || r.status === s) && (!q || (r.full_name + r.code + r.phone).toLowerCase().includes(q)));
    $("#ct").textContent = v.length + " of " + rows.length + " members";
    $("#tb").innerHTML = v.map(r => `<div class="rq ${r.status === "active" ? "g" : "b"} ar"><b>${esc(r.full_name)}</b> <span class="mk">${esc(r.status)}</span><p>${esc(r.code)}<br>${esc(r.position || "Member")} | ${esc(r.state)}, ${esc(r.country)}<br>${esc(r.phone)} | ${esc(r.email)} | ${r.share_contact ? "agrees to share contact" : "contact kept private"}<br>${esc(r.address)}</p><div class="rw"><button data-a="f:documents" data-id="${r.id}">Documents</button><button data-a="f:cv" data-id="${r.id}">CV</button><button data-a="f:payment" data-id="${r.id}">Payment proof</button><button data-a="ok" data-id="${r.id}">Approve (2 years)</button><button data-a="no" data-id="${r.id}">Suspend</button><button data-a="sc" data-id="${r.id}" data-v="${r.share_contact ? 1 : 0}">Share contact: ${r.share_contact ? "ON" : "OFF"}</button><button data-a="sd" data-id="${r.id}" data-v="${r.share_docs ? 1 : 0}">Share documents: ${r.share_docs ? "ON" : "OFF"}</button><button data-a="del" data-id="${r.id}">Delete</button><button data-a="sh" data-id="${r.id}" data-v="${r.share_contact ? 1 : 0}">Partners can see contact: ${r.share_contact ? "Yes" : "No"}</button>${r.docs_path?`<button data-a="doc" data-code="${esc(r.code)}">View documents</button>`:""}</div></div>`).join("") || "<p>No members found.</p>";
    document.querySelectorAll("[data-a]").forEach(b => b.onclick = () => act(b));
  };
  const act = async b => {
    if (b.dataset.a === "sh") {
      const x = await supabase.from("members").update({ share_contact: b.dataset.v !== "1" }).eq("id", b.dataset.id);
      if (x.error) b.textContent = "Failed"; else load();
      return;
    }
    if (b.dataset.a === "doc") {
      const t = await supabase.auth.getSession();
      b.textContent = "Opening...";
      const r = await fetch("/api/docs?code=" + encodeURIComponent(b.dataset.code), { headers: { Authorization: "Bearer " + t.data.session.access_token } });
      const d = await r.json();
      b.textContent = "View documents";
      if (r.ok) window.open(d.url, "_blank", "noopener"); else b.textContent = d.error || "Failed";
      return;
    }
    const id = b.dataset.id, a = b.dataset.a;
    if (a.startsWith("f:")) {
      b.textContent = "Loading...";
      const s3 = await supabase.auth.getSession();
      const r3 = await fetch("/api/memberdoc?id=" + id + "&kind=" + a.slice(2), { headers: { Authorization: "Bearer " + s3.data.session.access_token } });
      if (!r3.ok) { b.textContent = "Not uploaded"; return }
      const d3 = await r3.json();
      b.outerHTML = `<a class="btn" href="${d3.url}" target="_blank" rel="noopener">Open ${a.slice(2)}</a>`;
      return;
    }
    if (a === "del" && b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; return }
    if (a === "sc" || a === "sd") { const x = await supabase.from("members").update(a === "sc" ? { share_contact: b.dataset.v !== "1" } : { share_docs: b.dataset.v !== "1" }).eq("id", id); if (x.error) b.textContent = "Failed"; else load(); return }
    let res;
    if (a === "del") res = await supabase.from("members").delete().eq("id", id);
    else {
      const v = new Date(); v.setFullYear(v.getFullYear() + 2);
      res = await supabase.from("members").update(a === "ok" ? { status: "active", approved_at: new Date().toISOString(), valid_until: v.toISOString().slice(0, 10) } : { status: "suspended" }).eq("id", id);
    }
    if (res.error) { b.textContent = "Failed"; return }
    load();
  };
  const load = async () => { const r = await supabase.from("members").select("*").order("created_at", { ascending: false }).limit(500); rows = r.data || []; show() };
  await load();
  A.insertAdjacentHTML("beforeend", `<h2>Message members</h2><label class="fld">Subject<input id="ms"></label><label class="fld">Message<textarea id="mb" rows="5"></textarea></label><label class="ck"><input id="ma" type="checkbox" checked> Active members only</label><button class="go" id="mx">Send to members</button><p class="er" id="mr"></p>`);
  $("#mx").onclick = async () => {
    const bt = $("#mx"), mr = $("#mr");
    if (bt.dataset.sure !== "1") { bt.dataset.sure = "1"; bt.textContent = "Tap again to send"; return }
    bt.dataset.sure = ""; bt.textContent = "Send to members"; mr.textContent = "Sending...";
    const s2 = await supabase.auth.getSession();
    const r = await fetch("/api/email", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + s2.data.session.access_token }, body: JSON.stringify({ action: "broadcast", subject: $("#ms").value, message: $("#mb").value, activeOnly: $("#ma").checked }) });
    const d = await r.json();
    mr.textContent = r.ok ? "Sent to " + d.sent + " of " + d.total + " members." : (d.error || "Could not send.");
  };
  $("#q").oninput = show; $("#sf").onchange = show;
  $("#lo").onclick = logout;
}

gate(A, panel);
