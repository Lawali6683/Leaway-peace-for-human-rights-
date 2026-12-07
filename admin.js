import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function panel() {
  A.innerHTML = `<h1>Certificates</h1><div class="bt"><input id="q" placeholder="Search name or code"><button id="lo">Log out</button></div><p id="ct" class="mk"></p><div id="tb"></div>`;
  let rows = [];
  const show = () => {
    const q = $("#q").value.trim().toLowerCase();
    const v = rows.filter(r => !q || r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q));
    $("#ct").textContent = v.length + " of " + rows.length + " certificates";
    $("#tb").innerHTML = v.map(r => `<div class="rq g ar"><b>${esc(r.name)}</b><p>${esc(r.code)} | ${r.pct}% | ${esc(r.lang)} | ${new Date(r.completed_at).toLocaleString("en-GB")}</p><div class="rw"><a class="btn" href="cert.html?code=${encodeURIComponent(r.code)}" target="_blank" rel="noopener">View</a><button data-id="${r.id}">Delete</button></div></div>`).join("") || "<p>No certificates yet.</p>";
    document.querySelectorAll("[data-id]").forEach(b => b.onclick = async () => {
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; return }
      const { error } = await supabase.from("certificates").delete().eq("id", b.dataset.id);
      if (error) { b.textContent = "Failed" } else { rows = rows.filter(r => r.id !== b.dataset.id); show() }
    });
  };
  const r = await supabase.from("certificates").select("*").order("completed_at", { ascending: false }).limit(500);
  rows = r.data || [];
  show();
  $("#q").oninput = show;
  $("#lo").onclick = logout;
}

gate(A, panel);
