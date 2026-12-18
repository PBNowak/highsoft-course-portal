document.addEventListener("DOMContentLoaded", () => {
    const dropdown = document.querySelector(".student-nav-dropdown");
    const toggle = document.querySelector(".student-nav-toggle");
    const menu = document.querySelector(".student-nav-menu");

    if (!dropdown || !toggle || !menu) return;

    // --- Demo login ---
    // There is no real login system. localStorage remembers if the demo
    // user has logged out, so it stays that way when you change page.
    const userName = document.querySelector(".demo-user-name");
    const logoutLink = document.querySelector(".demo-logout");

    if (userName && logoutLink) {
        const loggedOut = localStorage.getItem("demoLoggedOut") === "true";

        if (loggedOut) {
            userName.textContent = "Log in";
            logoutLink.textContent = "Log in as Kari (demo)";

            // Logged out: no profile to show, so remove the link from the menu
            const profileLink = menu.querySelector('a[href="profile.html"]');
            if (profileLink) profileLink.remove();
        }

        // Stay on the same page when logging in or out
        // (the profile page sends logged out users to the home page itself)
        logoutLink.href = window.location.href;

        // Clicking flips the state: logged in → out, logged out → in
        logoutLink.addEventListener("click", () => {
            localStorage.setItem("demoLoggedOut", String(!loggedOut));
        });
    }

    function closeMenu() {
        menu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", () => {
        const isOpen = toggle.getAttribute("aria-expanded") === "true";
        menu.hidden = isOpen;
        toggle.setAttribute("aria-expanded", String(!isOpen));
    });

    document.addEventListener("click", (event) => {
        if (!dropdown.contains(event.target)) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
            toggle.focus();
        }
    });
});

// Mobile menu: open and close the main navigation
document.addEventListener("DOMContentLoaded", () => {
    const navToggle = document.querySelector(".nav-toggle");
    const mainMenu = document.getElementById("main-menu");

    if (!navToggle || !mainMenu) return;

    navToggle.addEventListener("click", () => {
        const isOpen = navToggle.getAttribute("aria-expanded") === "true";

        navToggle.setAttribute("aria-expanded", String(!isOpen));
        navToggle.setAttribute(
            "aria-label",
            isOpen ? "Open menu" : "Close menu",
        );
        mainMenu.classList.toggle("is-open", !isOpen);
    });
});

// Sticky header: measure its height and save it as a CSS variable,
// so the lesson list and #links stop below the header, not under it.
// The height changes when the menu wraps, so it is measured again on resize.
function setHeaderHeight() {
    const header = document.querySelector("header");
    if (!header) return;

    document.documentElement.style.setProperty(
        "--header-height",
        `${header.offsetHeight}px`,
    );
}

document.addEventListener("DOMContentLoaded", setHeaderHeight);
window.addEventListener("resize", setHeaderHeight);
