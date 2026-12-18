// AI-assisted: this file was written with help from Claude (AI),
// because a custom dropdown was above our level. We have gone through it
// and can explain how it works.

// Styled dropdowns for the filters and the Sort button.
// The browser's own dropdown list can't be styled the same in every browser,
// so each <select> gets a button and a menu we style ourselves.
// The real <select> is hidden but still keeps the value, so script.js and
// landing.js work like before.

document.addEventListener("DOMContentLoaded", () => {
    document
        .querySelectorAll(".course-filters select, select[data-label]")
        .forEach(createDropdown);
});

// Build a button + menu for one <select>
function createDropdown(select) {
    const wrapper = document.createElement("div");
    wrapper.className = "dropdown";
    // Name for screen readers, e.g. "Filter by level"
    wrapper.dataset.name =
        select.getAttribute("aria-label") ||
        select.labels[0]?.textContent ||
        "";

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "dropdown-toggle";
    toggle.setAttribute("aria-expanded", "false");

    const menu = document.createElement("div");
    menu.className = "dropdown-menu";
    menu.hidden = true;

    // One menu button per option in the select
    Array.from(select.options).forEach((option) => {
        const item = document.createElement("button");
        item.type = "button";
        item.textContent = option.textContent;
        item.dataset.value = option.value;

        item.addEventListener("click", () => {
            select.value = option.value;
            select.dispatchEvent(new Event("change")); // tells the page to filter or sort again
            updateDropdown(select);
            closeAllDropdowns();
            toggle.focus();
        });

        menu.appendChild(item);
    });

    toggle.addEventListener("click", () => {
        const isOpen = toggle.getAttribute("aria-expanded") === "true";
        closeAllDropdowns(); // only one menu open at a time

        if (!isOpen) {
            menu.hidden = false;
            toggle.setAttribute("aria-expanded", "true");
        }
    });

    // Put the wrapper where the select was, and move the select inside it
    select.before(wrapper);
    wrapper.append(toggle, menu, select);
    select.hidden = true;

    updateDropdown(select);
}

// Show the chosen value on the button and mark it in the menu
function updateDropdown(select) {
    const wrapper = select.closest(".dropdown");
    const toggle = wrapper.querySelector(".dropdown-toggle");
    const chosen = select.options[select.selectedIndex];

    // A fixed text if the select has data-label (like "Sort"), otherwise the chosen option
    toggle.textContent = select.dataset.label || chosen.textContent;
    toggle.setAttribute(
        "aria-label",
        `${wrapper.dataset.name}: ${chosen.textContent}`,
    );

    wrapper.querySelectorAll(".dropdown-menu button").forEach((item) => {
        item.setAttribute(
            "aria-pressed",
            String(item.dataset.value === select.value),
        );
    });
}

// Update all buttons, e.g. after landing.js has reset the filters
function refreshDropdowns() {
    document.querySelectorAll(".dropdown select").forEach(updateDropdown);
}

function closeAllDropdowns() {
    document.querySelectorAll(".dropdown-toggle").forEach((toggle) => {
        toggle.setAttribute("aria-expanded", "false");
    });
    document.querySelectorAll(".dropdown-menu").forEach((menu) => {
        menu.hidden = true;
    });
}

// Close when clicking outside or pressing Escape
document.addEventListener("click", (event) => {
    if (!event.target.closest(".dropdown")) closeAllDropdowns();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeAllDropdowns();
});
