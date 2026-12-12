import { supabase } from "./supabase.js";
import { gate } from "./auth.js";
const raw = window.fetch.bind(window);
window.fetch = async (u, o = {}) => {
  if (typeof u === "string" && /^\/api\/(member|email|docs|photo|links)/.test(u)) {
    const { data } = await supabase.auth.getSession();
    if (data.session) o = { ...o, headers: { ...o.headers, Authorization: `Bearer ${data.session.access_token}` } };
  }
  return raw(u, o);
};
gate(document.querySelector("#app"), () => window.lpStart());
