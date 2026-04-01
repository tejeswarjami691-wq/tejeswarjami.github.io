(function () {
  const root = document.documentElement;

  const themes = ["light", "bw"];
  const themeConfig = {
    light: { icon: "☀️", label: "Light" },
    bw: { icon: "◑", label: "B&W" }
  };

  function getPreferredTheme() {
    const saved = localStorage.getItem("theme");
    if (saved && themes.includes(saved)) return saved;
    return "light";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    const cfg = themeConfig[theme];
    const icon = document.getElementById("themeIcon");
    if (icon) icon.textContent = cfg.icon;
  }

  // Apply saved/preferred theme immediately (before React mounts) to avoid flash
  applyTheme(getPreferredTheme());

  // Wait for React to mount the toggle button, then wire it up
  function bindThemeToggle() {
    const themeToggle = document.getElementById("themeToggle");
    if (!themeToggle) {
      window.setTimeout(bindThemeToggle, 80);
      return;
    }
    // Sync the button label/icon with current theme
    applyTheme(root.getAttribute("data-theme") || "light");
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "light";
      const idx = themes.indexOf(current);
      const next = themes[(idx + 1) % themes.length];
      applyTheme(next);
    });
  }
  bindThemeToggle();

  // Scroll reveal (IntersectionObserver)
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));

    const isInViewport = (el) => {
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight * 0.9 && r.bottom > 0;
    };
    window.setTimeout(() => {
      revealEls.forEach((el) => {
        if (!el.classList.contains("is-visible") && isInViewport(el)) el.classList.add("is-visible");
      });
    }, 250);
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Smooth scroll for same-page anchors
  document.addEventListener("click", (e) => {
    const a = e.target && e.target.closest ? e.target.closest("a[href^='#']") : null;
    if (!a) return;

    const hash = a.getAttribute("href");
    if (!hash || hash === "#") return;

    const target = document.querySelector(hash);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    history.pushState(null, "", hash);
  });
})();
