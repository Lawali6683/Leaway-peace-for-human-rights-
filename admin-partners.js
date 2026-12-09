import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
import { imageField } from "./upload.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function panel() {
  A.innerHTML = `<h1>Partners</h1><p>Add organisations that work with LPFHRA. Their logo and name show on the home page.</p>
<form id="f"><label class="fld">Organisation name<input id="n" required maxlength="120"></label><div id="im"></div>
<label class="fld">Website (optional)<input id="l" type="url" placeholder="https://..."></label>
<button class="go" type="submit" id="sb">Add partner</button><p class="er" id="er"></p></form>
<h2>Partners</h2><div id="ls"></div><button id="lo">Log out</button>`;
  const im = imageField($("#im"), { multiple: false, label: "Logo" });
  const list = async () => {
    const r = await supabase.from("partners").select("*").order("created_at", { ascending: false });
    if (r.error) { $("#ls").innerHTML = `<p class="er">Could not load partners: ${esc(r.error.message)}</p>`; return }
    $("#ls").innerHTML = (r.data || []).map(p => `<div class="rq g"><b>${esc(p.name)}</b><p><img src="${esc(p.logo_url)}" alt="" style="max-width:120px;max-height:70px;object-fit:contain"></p><button data-id="${p.id}">Delete</button></div>`).join("") || "<p>No partners yet.</p>";
    document.querySelectorAll("[data-id]").forEach(b => b.onclick = async () => {
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; return }
      const x = await supabase.from("partners").delete().eq("id", b.dataset.id);
      if (x.error) b.textContent = "Failed"; else list();
    });
  };
  $("#f").onsubmit = async ev => {
    ev.preventDefault();
    const er = $("#er"), sb = $("#sb");
    sb.disabled = true; er.textContent = "Uploading...";
    try {
      const logo = (await im.get())[0];
      if (!logo) { sb.disabled = false; return er.textContent = "Please add the logo." }
      const r = await supabase.from("partners").insert({ name: $("#n").value.trim(), logo_url: logo, link: $("#l").value.trim() || null });
      if (r.error) throw r.error;
      $("#f").reset(); im.clear(); er.textContent = "Added.";
      list();
    } catch (z) { er.textContent = "Could not add. " + (z.message || "") }
    sb.disabled = false;
  };
  $("#lo").onclick = logout;
  list();
}
gate(A, panel);
