async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}

function showMessage(elementId, message, type = "") {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.className = `notice ${type}`.trim();
  el.hidden = false;
}

async function loadNavUser() {
  try {
    const data = await api("/api/me");
    const user = data.user;
    const loginLink = document.getElementById("loginLink");
    const registerLink = document.getElementById("registerLink");
    const bookingLink = document.getElementById("myBookingsLink");
    const adminLink = document.getElementById("adminLink");
    const logoutBtn = document.getElementById("logoutBtn");
    const userLabel = document.getElementById("userLabel");

    if (user) {
      if (loginLink) loginLink.hidden = true;
      if (registerLink) registerLink.hidden = true;
      if (bookingLink) bookingLink.hidden = false;
      if (logoutBtn) logoutBtn.hidden = false;
      if (adminLink) adminLink.hidden = user.role !== "admin";
      if (userLabel) {
        userLabel.hidden = false;
        userLabel.textContent = `Hi, ${user.firstName}`;
      }
    }
  } catch (_) {}
}

async function logout() {
  try {
    await api("/api/logout", { method: "POST" });
    location.href = "/index.html";
  } catch (error) {
    alert(error.message);
  }
}

async function requireAdminClient() {
  const me = await api("/api/me");
  if (!me.user || me.user.role !== "admin") {
    location.href = "/login.html";
    throw new Error("Administrator access required.");
  }
  return me.user;
}

document.addEventListener("DOMContentLoaded", () => {
  loadNavUser();
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);
});
