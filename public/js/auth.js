document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const data = await api("/api/login", {
          method: "POST",
          body: JSON.stringify({
            email: loginForm.email.value,
            password: loginForm.password.value
          })
        });
        location.href = data.user.role === "admin" ? "/admin.html" : "/index.html";
      } catch (error) {
        showMessage("message", error.message, "error");
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (registerForm.password.value !== registerForm.confirmPassword.value) {
        return showMessage("message", "Passwords do not match.", "error");
      }
      try {
        await api("/api/register", {
          method: "POST",
          body: JSON.stringify({
            firstName: registerForm.firstName.value,
            lastName: registerForm.lastName.value,
            email: registerForm.email.value,
            password: registerForm.password.value
          })
        });
        location.href = "/index.html";
      } catch (error) {
        showMessage("message", error.message, "error");
      }
    });
  }
});
