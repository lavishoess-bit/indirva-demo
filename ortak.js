const db = supabase.createClient("https://aralpnbvuuhvyowlvrlz.supabase.co", "sb_publishable_dykmf0tSRm3pjfFLGhn4FA_p3oIMnsy", { auth: { storageKey: location.pathname.includes("yonetim") ? "indirva-yonetim" : "indirva-esnaf" } });
const $ = id => document.getElementById(id);
const say = t => { $("msg").textContent = t; };
const errText = e => e.code === "P0001" ? e.message : "İşlem yapılamadı: " + e.message;
async function signIn() {
  const { error } = await db.auth.signInWithPassword({ email: $("email").value.trim().toLowerCase(), password: $("pass").value });
  return error;
}
