document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;
    const body = document.body;
    const header = document.querySelector(".site-header");
    const navToggle = document.querySelector(".nav-toggle");
    const navLinks = document.querySelectorAll(".nav-link");
    const themeToggle = document.getElementById("themeToggle");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Theme: light by default, remembered once the visitor picks one. */

    function getStoredTheme() {
        try {
            return window.localStorage.getItem("portfolio-theme");
        } catch {
            return null;
        }
    }

    function storeTheme(theme) {
        try {
            window.localStorage.setItem("portfolio-theme", theme);
        } catch {
            // Storage can be unavailable in private or restricted browsing.
        }
    }

    function applyTheme(theme) {
        const isDark = theme === "dark";
        root.classList.toggle("dark-theme", isDark);
        themeToggle?.setAttribute("aria-pressed", String(isDark));
        themeToggle?.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");

        const icon = themeToggle?.querySelector("i");
        if (icon) {
            icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
        }
    }

    applyTheme(getStoredTheme() === "dark" ? "dark" : "light");

    themeToggle?.addEventListener("click", () => {
        const next = root.classList.contains("dark-theme") ? "light" : "dark";
        applyTheme(next);
        storeTheme(next);
    });

    /* Navigation */

    function closeNav() {
        body.classList.remove("nav-open");
        navToggle?.setAttribute("aria-expanded", "false");
        navToggle?.setAttribute("aria-label", "Open navigation");
    }

    navToggle?.addEventListener("click", () => {
        const isOpen = body.classList.toggle("nav-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
        navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeNav();
    });

    document.querySelectorAll("a[href^='#']").forEach((link) => {
        link.addEventListener("click", (event) => {
            const targetId = link.getAttribute("href");
            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);
            if (!target) return;

            event.preventDefault();
            closeNav();

            const headerOffset = (header?.offsetHeight || 68) + 8;
            const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset);
            window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
            window.history.pushState(null, "", targetId);
        });
    });

    /* Highlight the current section in the navigation. */

    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
        });
    }, {
        rootMargin: "-40% 0px -55% 0px",
        threshold: 0
    });

    sections.forEach((section) => sectionObserver.observe(section));

    /* Project filters */

    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const filter = button.dataset.filter || "all";

            filterButtons.forEach((item) => {
                item.classList.toggle("active", item === button);
                item.setAttribute("aria-pressed", String(item === button));
            });

            projectCards.forEach((card) => {
                const categories = (card.dataset.category || "").split(" ");
                const show = filter === "all" || categories.includes(filter);
                card.classList.toggle("is-hidden", !show);
            });
        });
    });

    /* Contact form: opens the visitor's email app with the message filled in. */

    const form = document.getElementById("contactForm");

    form?.addEventListener("submit", (event) => {
        event.preventDefault();

        const formData = new FormData(form);
        const name = String(formData.get("name") || "").trim();
        const email = String(formData.get("email") || "").trim();
        const message = String(formData.get("message") || "").trim();

        if (!name || !email || !message) return;

        const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
        const bodyText = [`Name: ${name}`, `Email: ${email}`, "", message].join("\n");

        window.location.href = `mailto:abdurrehmanmujadad@gmail.com?subject=${subject}&body=${encodeURIComponent(bodyText)}`;
        form.reset();
    });
});
