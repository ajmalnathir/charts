// theme.js
document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const toggleBtn = document.getElementById("themeToggle");

  if (!toggleBtn) return;

  const icon = toggleBtn.querySelector("i");

  // 🌓 Load saved preference
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    enableDarkMode();
  } else {
    disableDarkMode();
  }

  // 🌙 Toggle on click
  toggleBtn.addEventListener("click", () => {
    if (body.classList.contains("dark-mode")) {
      disableDarkMode();
      localStorage.setItem("theme", "light");
    } else {
      enableDarkMode();
      localStorage.setItem("theme", "dark");
    }
  });

  // --- Helper functions ---
  function enableDarkMode() {
    body.classList.add("dark-mode");
    toggleBtn.classList.remove("btn-outline-secondary");
    toggleBtn.classList.add("btn-light");
    toggleBtn.innerHTML = `<i class="bi bi-sun"></i> Light Mode`;
  }

  function disableDarkMode() {
    body.classList.remove("dark-mode");
    toggleBtn.classList.remove("btn-light");
    toggleBtn.classList.add("btn-outline-secondary");
    toggleBtn.innerHTML = `<i class="bi bi-moon-stars"></i> Dark Mode`;
  }
});
