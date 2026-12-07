import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const AL = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const mkCode = () => { const b = new Uint8Array(12); crypto.getRandomValues(b); const s = [...b].map(v => AL[v % AL.length]).join(""); return s.slice(0, 4) + "-" + s.slice(4, 8) + "-" + s.slice(8) };

function panel() {
  A.innerHTML = `<h1>Partner access codes</h1><p>Give a partner organisation a code. They open <b>${esc(location.origin)}/org</b> and type the code. A code works only once. After it is used, a new code is made and shown here. Send the new code only if you want them to see the page again.</p>
<form id="f"><label class="fld">Organisation name<input id="n" required maxlength="120"></label><button class="go" type="submit">Create code</button><p class="er" id="er"></p></form>
<div class="bt"><button id="rf">Refresh</button><button id="lo">Log out</button></div><div id="ls"></div>`;
  const list = async () => {
    const r = await supabase.from("orgs").select("*").order("created_at", { ascending: false });
    $("#ls").innerHTML = (r.data || []).map(o => `<div class="rq g"><b>${esc(o.name)}</b><p>Opened ${o.uses} time(s)${o.last_used_at ? ". Last: " + new Date(o.last_used_at).toLocaleString("en-GB") : ". Not opened yet."}</p><p class="scr" style="background:#0b4a2e;color:#fff;display:inline-block;padding:8px 14px;border-radius:8px;font:700 1.2rem monospace">${esc(o.current_code)}</p><div class="rw"><button data-c="${o.id}" data-code="${esc(o.current_code)}">Copy message</button><button data-n="${o.id}">New code</button></div><button data-x="${o.id}">Delete</button></div>`).join("") || "<p>No partners yet.</p>";
    document.querySelectorAll("[data-c]").forEach(b => b.onclick = async () => {
      const t = "Open " + location.origin + "/org and enter this access code: " + b.dataset.code + "\nThe code works once.";
      try { await navigator.clipboard.writeText(t); b.textContent = "Copied" } catch (z) { prompt("Copy this message", t) }
    });
    document.querySelectorAll("[data-n]").forEach(b => b.onclick = async () => { const x = await supabase.from("orgs").update({ current_code: mkCode() }).eq("id", b.dataset.n); if (x.error) b.textContent = "Failed"; else list() });
    document.querySelectorAll("[data-x]").forEach(b => b.onclick = async () => {
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; return }
      const x = await supabase.from("orgs").delete().eq("id", b.dataset.x);
      if (x.error) b.textContent = "Failed"; else list();
    });
  };
  $("#f").onsubmit = async ev => {
    ev.preventDefault();
    const r = await supabase.from("orgs").insert({ name: $("#n").value.trim(), current_code: mkCode() });
    $("#er").textContent = r.error ? "Could not save. " + r.error.message : "Created.";
    if (!r.error) { $("#n").value = ""; list() }
  };
  $("#rf").onclick = list; $("#lo").onclick = logout;
  list();
}
gate(A, panel);
