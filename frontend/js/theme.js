// Load the saved theme preference
const savedTheme = localStorage.getItem("theme") || "light";

document.documentElement.dataset.theme = savedTheme;

// Update the accessible button state
function updateThemeButton() {
    const isDark = document.documentElement.dataset.theme === "dark";

    document.querySelectorAll(".theme-toggle").forEach((button) => {
        button.setAttribute("aria-pressed", isDark);

        // Hover text: tells the user what clicking the button will do
        button.title = isDark ? "Switch to light mode" : "Switch to dark mode";
    });
}

// Switch between light and dark mode
function toggleTheme() {
    const currentTheme = document.documentElement.dataset.theme;

    const newTheme = currentTheme === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = newTheme;

    // Remember the user's preference
    localStorage.setItem("theme", newTheme);

    updateThemeButton();
    // Notify charts that the theme has changed
    document.dispatchEvent(new Event("themeChanged"));
}

// Update the button when the page loads
document.addEventListener("DOMContentLoaded", updateThemeButton);
