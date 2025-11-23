// script.js
document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = document.getElementById("login-btn");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  loginBtn.addEventListener("click", (e) => {
    e.preventDefault();

    const email = (emailInput.value || "").trim();
    const password = (passwordInput.value || "").trim();

    // Hardcoded credentials
    if (email === "admin@gmail.com" && password === "12345") {
      // Optionally store a simple flag to show user is logged in
      localStorage.setItem("loggedIn", "true");
      // Redirect to tasks page
      window.location.href = "tasks.html";
    } else {
      // Simple inline error UI (you can change to nicer UI later)
      alert("Invalid Email or Password. Try admin@gmail.com / 12345");
    }
  });

  // Optional: allow pressing Enter to submit from password field
  passwordInput.addEventListener("keyup", (ev) => {
    if (ev.key === "Enter") loginBtn.click();
  });
});
