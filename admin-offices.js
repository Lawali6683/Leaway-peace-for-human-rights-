import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function panel() {
  const s = await supabase.auth.getSession();
  const email = (s.data.session.user.email || "").toLowerCase();
  A.innerHTML = `<h1>Offices and phone numbers</h1><p>Members see these numbers on the report page, to call or message the office for their country.</p>
<h2>My region</h2><p class="sub">Your own area. Reports for this country are marked "Your region" for you.</p>
<form id="rf"><label class="fld">3-letter country code (empty = all regions)<input id="rc" maxlength="3" placeholder="NIG"></label><button class="go" type="submit">Save my region</button><p class="er" id="rr"></p></form>
<h2>Add a number</h2>
<form id="f"><label class="fld">Country<input id="co" required placeholder="Nigeria"></label><label class="fld">3-letter country code<input id="cd" required maxlength="3" placeholder="NIG"></label><label class="fld">State or region (optional)<input id="st"></label><label class="fld">Title<input id="ti" required placeholder="Ambassador, Coordinator, Emergency line"></label><label class="fld">Name (optional)<input id="nm"></label><label class="fld">Phone number<input id="ph" type="tel" placeholder="+234..."></label><label class="fld">WhatsApp number (optional)<input id="wa" type="tel"></label><label class="fld">Office address (optional)<textarea id="ad" rows="2"></textarea></label><button class="go" type="submit">Add</button><p class="er" id="er"></p></form>
<h2>Saved</h2><div id="ls"></div><button id="lo">Log out</button>`;
  const me = await supabase.from("admins").select("country_code").eq("email", email).single();
  $("#rc").value = (me.data && me.data.country_code) || "";
  $("#rf").onsubmit = async ev => {
    ev.preventDefault();
    const v = $("#rc").value.trim().toUpperCase();
    if (v && !/^[A-Z]{3}$/.test(v)) return $("#rr").textContent = "Use 3 letters, for example NIG.";
    const r = await supabase.from("admins").update({ country_code: v || null }).eq("email", email);
    $("#rr").textContent = r.error ? "Could not save." : "Saved.";
  };
  const list = async () => {
    const r = await supabase.from("offices").select("*").order("country").order("state");
    $("#ls").innerHTML = (r.data || []).map(o => `<div class="rq g"><b>${esc(o.title)}${o.name ? ": " + esc(o.name) : ""}</b><p>${esc(o.country)} (${esc(o.country_code)})${o.state ? ", " + esc(o.state) : ""}<br>${esc(o.phone || "")}${o.whatsapp ? " | WhatsApp " + esc(o.whatsapp) : ""}${o.address ? "<br>" + esc(o.address) : ""}</p><button data-id="${o.id}">Delete</button></div>`).join("") || "<p>Nothing saved yet.</p>";
    document.querySelectorAll("[data-id]").forEach(b => b.onclick = async () => {
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; return }
      const x = await supabase.from("offices").delete().eq("id", b.dataset.id);
      if (x.error) b.textContent = "Failed"; else list();
    });
  };
  $("#f").onsubmit = async ev => {
    ev.preventDefault();
    const code = $("#cd").value.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) return $("#er").textContent = "Country code must be 3 letters.";
    if (!$("#ph").value.trim() && !$("#wa").value.trim()) return $("#er").textContent = "Add a phone or WhatsApp number.";
    const r = await supabase.from("offices").insert({ country: $("#co").value.trim(), country_code: code, state: $("#st").value.trim() || null, title: $("#ti").value.trim(), name: $("#nm").value.trim() || null, phone: $("#ph").value.trim() || null, whatsapp: $("#wa").value.trim() || null, address: $("#ad").value.trim() || null });
    $("#er").textContent = r.error ? "Could not save. " + r.error.message : "Added.";
    if (!r.error) { $("#f").reset(); list() }
  };
  $("#lo").onclick = logout;
  list();
  try {
    const cs = await geoCountries();
    $("#co").setAttribute("list", "cl");
    $("#co").insertAdjacentHTML("afterend", `<datalist id="cl">${cs.map(c => `<option value="${esc(c[0])}">`).join("")}</datalist>`);
    $("#co").onchange = () => { const f = cs.find(c => c[0].toLowerCase() === $("#co").value.trim().toLowerCase()); if (f) $("#cd").value = f[1] };
  } catch (z) { }
}
gate(A, panel);
