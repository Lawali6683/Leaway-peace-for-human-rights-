import { supabase } from "./supabase.js";

function loginView(A, msg, ok) {
  A.innerHTML = `<h1>Admin login</h1><form id="lf"><label class="fld">Email<input id="lem" type="email" autocomplete="username" required></label><label class="fld">Password<span class="pw"><input id="lpw" type="password" autocomplete="current-password" required><button type="button" id="eye" aria-label="Show password">\u{1F441}\uFE0F</button></span></label><button class="go" type="submit">Log in</button></form><p class="er">${msg || ""}</p>`;
  const pw = A.querySelector("#lpw"), eye = A.querySelector("#eye");
  eye.onclick = () => {
    const show = pw.type === "password";
    pw.type = show ? "text" : "password";
    eye.textContent = show ? "\u{1F648}" : "\u{1F441}\uFE0F";
    eye.setAttribute("aria-label", show ? "Hide password" : "Show password");
  };
  A.querySelector("#lf").onsubmit = async ev => {
    ev.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email: A.querySelector("#lem").value.trim(), password: pw.value });
    if (error) loginView(A, "Wrong email or password. If this is the first time, the admin accounts must be created first on the setup page.", ok);
    else check(A, ok);
  };
}

async function check(A, ok) {
  const r = await supabase.from("admins").select("email").limit(1);
  if (r.error || !r.data || !r.data.length) {
    await supabase.auth.signOut();
    return loginView(A, "This account is not an admin, or the database setup is not finished.", ok);
  }
  ok();
  health();
}

export async function gate(A, ok) {
  const s = await supabase.auth.getSession();
  if (s.data.session) check(A, ok); else loginView(A, "", ok);
}

export async function logout() {
  await supabase.auth.signOut();
  location.reload();
}

const TABLES = ["admins", "certificates", "members", "member_positions", "posts", "partners", "finance", "accounts", "donors", "donations", "distributions", "offices", "reports", "report_notes", "orgs"];
async function health() {
  try {
    const last = +sessionStorage.getItem("lp_health") || 0;
    if (Date.now() - last < 6e5) return;
    const bad = [];
    for (const t of TABLES) { const r = await supabase.from(t).select("*", { count: "exact", head: true }); if (r.error) bad.push(t + " (" + r.error.message + ")") }
    const cols = await supabase.from("posts").select("kind,images,video_id,people").limit(1);
    if (cols.error && !bad.some(x => x.startsWith("posts"))) bad.push("posts columns (" + cols.error.message + ")");
    const mc = await supabase.from("members").select("share_contact,docs_path,status").limit(1);
    if (mc.error && !bad.some(x => x.startsWith("members"))) bad.push("members columns (" + mc.error.message + ")");
    if (!bad.length) { sessionStorage.setItem("lp_health", String(Date.now())); return }
    const d = document.createElement("div");
    d.className = "er";
    d.style.margin = "12px 5vw";
    d.textContent = "Database setup problem: " + bad.join("; ") + ". Open the Supabase SQL Editor and run supabase-all.sql once, then reload this page.";
    const app = document.querySelector("#app");
    app.parentNode.insertBefore(d, app);
  } catch (z) { }
}
