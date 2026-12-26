(() => {
  "use strict";

  const SUPABASE_URL =
    "https://gbmavjitcczyguquqgrl.supabase.co";

  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_Pk1FgM-KtkA2sX28o--v8w_4GXuW-Sf";

  const WEBSITE_URL =
    "https://lohith-raju26.github.io/Placement/";

  const login = document.getElementById("googleLogin");
  const logout = document.getElementById("googleLogout");
  const account = document.getElementById("accountName");

  if (!login || !logout || !account) {
    console.error("Account interface not found.");
    return;
  }

  if (!window.supabase) {
    login.disabled = true;
    login.textContent = "Login unavailable";
    return;
  }

  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  // Share the client with payments.js
  window.supabaseClient = client;

  function updateAccount(session) {
    const user = session?.user;

    login.hidden = Boolean(user);
    logout.hidden = !user;
    account.hidden = !user;

    login.disabled = false;
    logout.disabled = false;

    login.textContent = "Continue with Google";
    logout.textContent = "Sign out";

    account.textContent = user
      ? user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email ||
        "Account"
      : "";

    account.title = user?.email || "";
  }

  let toastTimer;

  function showMessage(message) {
    const toast = document.getElementById("toast");

    if (!toast) {
      alert(message);
      return;
    }

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.hidden = false;

    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3500);
  }

  login.addEventListener("click", async () => {
    login.disabled = true;
    login.textContent = "Connecting...";

    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: WEBSITE_URL
        }
      });

      if (error) throw error;

    } catch (error) {
      login.disabled = false;
      login.textContent = "Continue with Google";
      showMessage("Login failed: " + error.message);
    }
  });

  logout.addEventListener("click", async () => {
    logout.disabled = true;
    logout.textContent = "Signing out...";

    try {
      const { error } = await client.auth.signOut();

      if (error) throw error;

      updateAccount(null);
      showMessage("Signed out successfully.");

    } catch (error) {
      logout.disabled = false;
      logout.textContent = "Sign out";
      showMessage("Sign out failed: " + error.message);
    }
  });

  client.auth.onAuthStateChange((event, session) => {
    updateAccount(session);
  });

  async function initializeAccount() {
    try {
      const { data, error } =
        await client.auth.getSession();

      if (error) throw error;

      updateAccount(data.session);

    } catch (error) {
      console.error("Session error:", error.message);
      updateAccount(null);
    }
  }

  initializeAccount();

})();
