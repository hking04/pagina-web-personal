/* =========================================================
   Interacciones del portafolio
   - Navegación móvil accesible (foco, Escape, scroll bloqueado)
   - ScrollSpy + progreso de lectura + botón "volver arriba"
   - Animaciones de aparición con respeto a reduced-motion
   - Copiar correo con fallback para navegadores sin Clipboard API
========================================================= */
(() => {
    "use strict";

    const doc = document;
    const navbar = doc.getElementById("navbar");
    const navToggle = doc.getElementById("nav-toggle");
    const navMenu = doc.getElementById("nav-menu");
    const navLinks = Array.from(doc.querySelectorAll('.site-nav a[href^="#"]'));
    const sections = Array.from(doc.querySelectorAll("main section[id]"));
    const progressBar = doc.getElementById("scroll-progress-bar");
    const toTop = doc.getElementById("to-top");
    const yearSpans = Array.from(doc.querySelectorAll("[data-year]"));
    const copyBtn = doc.getElementById("copy-email-btn");
    const copyFeedback = doc.getElementById("copy-feedback");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktopQuery = window.matchMedia("(min-width: 901px)");

    let menuOpen = false;
    let lastFocused = null;
    let copyTimer = null;

    /* ---------------------------------------------------------
       1. Año automático
    --------------------------------------------------------- */
    if (yearSpans.length > 0) {
        const currentYear = String(new Date().getFullYear());
        yearSpans.forEach((span) => {
            span.textContent = currentYear;
        });
    }

    /* ---------------------------------------------------------
       2. Menú móvil accesible
    --------------------------------------------------------- */
    const isMenuVisible = () => Boolean(navMenu && navMenu.classList.contains("is-open"));

    function getMenuFocusables() {
        if (!navMenu) return [];
        return [
            navToggle,
            ...navMenu.querySelectorAll('a[href], button:not([disabled])')
        ].filter(Boolean);
    }

    // En móvil, el menú cerrado queda fuera del foco y del árbol de
    // accesibilidad. En escritorio siempre debe ser accesible.
    function syncMenuInert() {
        if (!navMenu) return;
        navMenu.inert = !desktopQuery.matches && !menuOpen;
    }

    function openMenu() {
        if (!navMenu || !navToggle || menuOpen) return;

        menuOpen = true;
        lastFocused = doc.activeElement;
        navMenu.inert = false;
        navMenu.classList.add("is-open");
        navToggle.setAttribute("aria-expanded", "true");
        navToggle.setAttribute("aria-label", "Cerrar menú de navegación");

        const firstLink = navMenu.querySelector("a[href]");
        if (firstLink) {
            requestAnimationFrame(() => firstLink.focus());
        }
    }

    function closeMenu({ restoreFocus = true } = {}) {
        if (!navMenu || !navToggle || !menuOpen) return;

        menuOpen = false;
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Abrir menú de navegación");
        syncMenuInert();

        if (restoreFocus) {
            const focusTarget = navToggle;
            if (focusTarget) focusTarget.focus();
        } else if (lastFocused && typeof lastFocused.focus === "function") {
            // Si el foco estaba en el menú y se cierra por navegación, no lo devolvemos
            // al botón: el enlace destino recibirá el foco más abajo.
        }
    }

    syncMenuInert();

    if (navToggle && navMenu) {
        navToggle.addEventListener("click", () => {
            if (menuOpen) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                const wasOpen = isMenuVisible();
                const href = link.getAttribute("href");
                closeMenu({ restoreFocus: false });

                if (wasOpen && href && href.length > 1) {
                    const target = doc.querySelector(href);
                    if (target) {
                        target.setAttribute("tabindex", "-1");
                        target.focus({ preventScroll: true });
                    }
                }
            });
        });

        doc.addEventListener("click", (event) => {
            if (
                menuOpen &&
                !navMenu.contains(event.target) &&
                !navToggle.contains(event.target)
            ) {
                closeMenu();
            }
        });

        desktopQuery.addEventListener("change", (event) => {
            if (event.matches && menuOpen) {
                closeMenu({ restoreFocus: false });
            }
            syncMenuInert();
        });
    }

    doc.addEventListener("keydown", (event) => {
        if (!menuOpen) return;

        if (event.key === "Escape") {
            event.preventDefault();
            closeMenu();
            return;
        }

        if (event.key !== "Tab") return;

        const focusables = getMenuFocusables();
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && doc.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    /* ---------------------------------------------------------
       3. ScrollSpy, progreso y botón "volver arriba"
    --------------------------------------------------------- */
    function setActiveLink() {
        if (sections.length === 0) return;

        const offset = (navbar ? navbar.offsetHeight : 0) + 140;
        const scrollY = window.scrollY;
        let currentId = sections[0].id;

        sections.forEach((section) => {
            if (section.getBoundingClientRect().top <= offset) {
                currentId = section.id;
            }
        });

        // En el fondo de la página, la última sección siempre debe quedar activa.
        const atBottom =
            window.innerHeight + scrollY >= doc.documentElement.scrollHeight - 4;
        if (atBottom && doc.documentElement.scrollHeight > window.innerHeight + 4) {
            currentId = sections[sections.length - 1].id;
        }

        navLinks.forEach((link) => {
            const isCurrent = link.getAttribute("href") === `#${currentId}`;
            if (isCurrent) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function updateScrollUI() {
        const scrollY = window.scrollY;
        const maxScroll =
            doc.documentElement.scrollHeight - window.innerHeight;

        if (navbar) {
            navbar.classList.toggle("is-scrolled", scrollY > 8);
        }

        if (progressBar) {
            const progress = maxScroll > 0 ? Math.min(scrollY / maxScroll, 1) : 0;
            progressBar.style.transform = `scaleX(${progress})`;
        }

        if (toTop) {
            toTop.classList.toggle("is-visible", scrollY > 620);
        }

        setActiveLink();
    }

    let scrollTicking = false;

    function onScroll() {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
            updateScrollUI();
            scrollTicking = false;
        });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateScrollUI();

    if (toTop) {
        toTop.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: reduceMotion ? "auto" : "smooth"
            });
        });
    }

    /* ---------------------------------------------------------
       4. Aparición de bloques al hacer scroll
    --------------------------------------------------------- */
    const revealElements = Array.from(doc.querySelectorAll(".reveal"));

    if (revealElements.length > 0) {
        if (reduceMotion || !("IntersectionObserver" in window)) {
            revealElements.forEach((el) => el.classList.add("is-visible"));
        } else {
            const revealObserver = new IntersectionObserver(
                (entries, observer) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add("is-visible");
                            observer.unobserve(entry.target);
                        }
                    });
                },
                {
                    threshold: 0.1,
                    rootMargin: "0px 0px -6% 0px"
                }
            );

            revealElements.forEach((el) => revealObserver.observe(el));
        }
    }

    /* ---------------------------------------------------------
       5. Copiar correo al portapapeles
    --------------------------------------------------------- */
    async function copyToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return;
        }

        const helper = doc.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.top = "-1000px";
        helper.style.opacity = "0";
        doc.body.appendChild(helper);
        helper.select();

        const copied = doc.execCommand("copy");
        doc.body.removeChild(helper);

        if (!copied) {
            throw new Error("No se pudo copiar el texto");
        }
    }

    if (copyBtn && copyFeedback) {
        const copyLabel = copyBtn.querySelector(".copy-btn-label");

        copyBtn.addEventListener("click", async () => {
            const email = copyBtn.dataset.email;
            if (!email) return;

            let message = "";
            try {
                await copyToClipboard(email);
                copyBtn.classList.add("is-copied");
                if (copyLabel) copyLabel.textContent = "Copiado";
                message = "Correo copiado al portapapeles.";
            } catch {
                message = `No se pudo copiar. Correo: ${email}`;
            }

            copyFeedback.textContent = message;
            clearTimeout(copyTimer);
            copyTimer = window.setTimeout(() => {
                copyFeedback.textContent = "";
                copyBtn.classList.remove("is-copied");
                if (copyLabel) copyLabel.textContent = "Copiar correo";
            }, 3200);
        });
    }
})();
