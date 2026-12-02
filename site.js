(() => {
    const navigation = document.querySelector("header nav");

    if (navigation) {
        navigation.id = navigation.id || "site-navigation";
        const toggle = document.createElement("button");
        toggle.className = "nav-toggle";
        toggle.type = "button";
        toggle.setAttribute("aria-controls", navigation.id);
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Mở menu điều hướng");
        toggle.innerHTML = '<span></span><span></span><span></span>';
        navigation.prepend(toggle);

        function setMenuOpen(isOpen) {
            navigation.classList.toggle("menu-open", isOpen);
            toggle.setAttribute("aria-expanded", String(isOpen));
            toggle.setAttribute("aria-label", isOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng");
        }

        toggle.addEventListener("click", () => {
            setMenuOpen(toggle.getAttribute("aria-expanded") !== "true");
        });

        navigation.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => setMenuOpen(false));
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        });
    }

    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const items = document.querySelectorAll("main > section, main article");
        if (items.length) {
            const observer = new IntersectionObserver((entries, activeObserver) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        activeObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });

            items.forEach((item, index) => {
                item.classList.add("reveal-on-scroll");
                item.style.setProperty("--reveal-delay", `${Math.min(index % 5, 4) * 55}ms`);
                observer.observe(item);
            });
        }
    }
})();
