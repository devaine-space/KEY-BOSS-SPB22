document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".site-header");
    const burger = document.querySelector(".burger");
    const navLinks = document.querySelectorAll(".nav__link");

    if (burger && header) {
        burger.addEventListener("click", () => {
            const isOpen = header.classList.toggle("is-open");
            burger.setAttribute("aria-expanded", String(isOpen));
        });

        navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                header.classList.remove("is-open");
                burger.setAttribute("aria-expanded", "false");
            });
        });
    }

    const faqCards = document.querySelectorAll(".faq-card");
    faqCards.forEach((card) => {
        const trigger = card.querySelector(".faq-card__trigger");
        const content = card.querySelector(".faq-card__content");
        if (!trigger || !content) {
            return;
        }

        trigger.addEventListener("click", () => {
            const isOpen = card.classList.toggle("is-open");
            trigger.setAttribute("aria-expanded", String(isOpen));
            content.style.maxHeight = isOpen ? `${content.scrollHeight}px` : "0px";
        });
    });

    const body = document.body;
    const openButtons = document.querySelectorAll("[data-modal-open]");
    const closeButtons = document.querySelectorAll("[data-modal-close]");

    const closeModals = () => {
        document.querySelectorAll(".modal.is-open").forEach((modal) => {
            modal.classList.remove("is-open");
        });
        body.classList.remove("no-scroll");
    };

    openButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const id = button.getAttribute("data-modal-open");
            const modal = document.querySelector(`.modal[data-modal="${id}"]`);
            if (!modal) {
                return;
            }

            modal.classList.add("is-open");
            body.classList.add("no-scroll");
        });
    });

    closeButtons.forEach((button) => {
        button.addEventListener("click", closeModals);
    });

    document.querySelectorAll(".modal").forEach((modal) => {
        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                closeModals();
            }
        });
    });

    window.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeModals();
        }
    });

    const mobileHeroQuery = window.matchMedia("(max-width: 760px)");
    const heroSection = document.querySelector(".hero");
    const situationsSection = document.querySelector(".section--situations");
    const servicesSection = document.querySelector("#services");
    const autoShiftTimers = [];
    let heroAutoShiftCancelled = false;
    let autoShiftInProgress = false;
    let userInterruptedAutoShift = false;

    const clearAutoShiftTimers = () => {
        while (autoShiftTimers.length) {
            window.clearTimeout(autoShiftTimers.pop());
        }
    };

    const cancelHeroAutoShift = () => {
        heroAutoShiftCancelled = true;
        autoShiftInProgress = false;
        clearAutoShiftTimers();
    };

    const queueAutoShift = (callback, delay) => {
        const timerId = window.setTimeout(() => {
            if (!heroAutoShiftCancelled) {
                callback();
            }
        }, delay);
        autoShiftTimers.push(timerId);
    };

    const scrollSectionUnderHeader = (section) => {
        if (!section) {
            return;
        }

        const headerHeight = header ? header.getBoundingClientRect().height : 0;
        const sectionTop = section.getBoundingClientRect().top + window.scrollY;
        const targetTop = Math.max(0, Math.round(sectionTop - headerHeight + 1));

        window.scrollTo({
            top: targetTop,
            behavior: "smooth"
        });
    };

    const startHeroAutoShift = () => {
        cancelHeroAutoShift();
        heroAutoShiftCancelled = false;
        userInterruptedAutoShift = false;

        if (!mobileHeroQuery.matches || !heroSection || !situationsSection || !servicesSection) {
            return;
        }

        queueAutoShift(() => {
            if (userInterruptedAutoShift) {
                cancelHeroAutoShift();
                return;
            }

            scrollSectionUnderHeader(situationsSection);
            autoShiftInProgress = true;

            queueAutoShift(() => {
                autoShiftInProgress = false;
            }, 1100);

            queueAutoShift(() => {
                if (userInterruptedAutoShift) {
                    cancelHeroAutoShift();
                    return;
                }

                scrollSectionUnderHeader(servicesSection);
                autoShiftInProgress = true;
                queueAutoShift(() => {
                    autoShiftInProgress = false;
                }, 1100);
            }, 8000);
        }, 5500);
    };

    ["touchstart", "pointerdown", "wheel", "keydown"].forEach((eventName) => {
        window.addEventListener(
            eventName,
            () => {
                userInterruptedAutoShift = true;
                cancelHeroAutoShift();
            },
            { passive: true }
        );
    });

    startHeroAutoShift();
    mobileHeroQuery.addEventListener("change", startHeroAutoShift);
});
