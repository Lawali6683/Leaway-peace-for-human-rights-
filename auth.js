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
}

export async function gate(A, ok) {
  const s = await supabase.auth.getSession();
  if (s.data.session) check(A, ok); else loginView(A, "", ok);
}

export async function logout() {
  await supabase.auth.signOut();
  location.reload();
}
