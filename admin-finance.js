import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const naira = n => "\u20A6" + Number(n).toLocaleString("en-NG", { maximumFractionDigits: 2 });

function panel() {
  A.innerHTML = `<h1>Money records</h1><p>Record money received and money spent, and explain where it went. The home page shows the totals and the balance.</p>
<div id="sm"></div>
<form id="f"><label class="fld">Type<select id="ty"><option value="income">Money received</option><option value="spending">Money spent</option></select></label>
<label class="fld">Amount (Naira)<input id="am" type="number" step="0.01" min="0.01" required></label>
<label class="fld">Title<input id="ti" required maxlength="150" placeholder="e.g. Donation from a member"></label>
<label class="fld">Explanation (where it came from or where it went)<textarea id="no" rows="3"></textarea></label>
<label class="fld">Date<input id="dt" type="date" required></label>
<button class="go" type="submit">Save record</button><p class="er" id="er"></p></form>
<h2>Records</h2><div id="ls"></div>
<h2>Where to send support</h2><p class="sub">Bank or wallet details shown on the home page.</p>
<form id="af"><label class="fld">Name<input id="al" required maxlength="100" placeholder="e.g. Bank account"></label><label class="fld">Details<textarea id="ad" rows="3" required placeholder="Bank, account number, account name"></textarea></label><button class="go" type="submit">Add</button></form><div id="as"></div><button id="lo">Log out</button>`;
  $("#dt").value = new Date().toISOString().slice(0, 10);
  const del = (tbl, b, fn) => async () => {
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; return }
    const x = await supabase.from(tbl).delete().eq("id", b.dataset.id);
    if (x.error) b.textContent = "Failed"; else fn();
  };
  const list = async () => {
    const r = await supabase.from("finance").select("*").order("entry_date", { ascending: false }).order("created_at", { ascending: false }).limit(500);
    if (r.error) { $("#ls").innerHTML = `<p class="er">Could not load records: ${esc(r.error.message)}</p>`; return }
    const d = r.data || [];
    const i = d.filter(x => x.type === "income").reduce((a, x) => a + Number(x.amount), 0), o = d.filter(x => x.type === "spending").reduce((a, x) => a + Number(x.amount), 0);
    $("#sm").innerHTML = `<div class="rq g"><b>Received: ${naira(i)}</b><p>Spent: ${naira(o)}<br><b>Balance: ${naira(i - o)}</b></p></div>`;
    $("#ls").innerHTML = d.map(x => `<div class="rq ${x.type === "income" ? "g" : "b"}"><b>${x.type === "income" ? "Received" : "Spent"}: ${naira(x.amount)}</b><p>${esc(x.title)}<br>${esc(x.entry_date)}</p><button data-f="${x.id}" data-id="${x.id}">Delete</button></div>`).join("") || "<p>No records yet.</p>";
    document.querySelectorAll("[data-f]").forEach(b => b.onclick = del("finance", b, list));
  };
  const accs = async () => {
    const r = await supabase.from("accounts").select("*").order("sort").order("created_at");
    $("#as").innerHTML = (r.data || []).map(x => `<div class="rq g"><b>${esc(x.label)}</b><p>${esc(x.details).replace(/\n/g, "<br>")}</p><button data-a="${x.id}" data-id="${x.id}">Delete</button></div>`).join("");
    document.querySelectorAll("[data-a]").forEach(b => b.onclick = del("accounts", b, accs));
  };
  $("#f").onsubmit = async ev => {
    ev.preventDefault();
    const r = await supabase.from("finance").insert({ type: $("#ty").value, amount: $("#am").value, title: $("#ti").value.trim(), note: $("#no").value.trim() || null, entry_date: $("#dt").value });
    $("#er").textContent = r.error ? "Could not save. " + r.error.message : "Saved.";
    if (!r.error) { $("#am").value = ""; $("#ti").value = ""; $("#no").value = ""; list() }
  };
  $("#af").onsubmit = async ev => {
    ev.preventDefault();
    const r = await supabase.from("accounts").insert({ label: $("#al").value.trim(), details: $("#ad").value.trim() });
    if (!r.error) { $("#al").value = ""; $("#ad").value = ""; accs() }
  };
  $("#lo").onclick = logout;
  list(); accs();
}
gate(A, panel);
