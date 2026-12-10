/**
 * White Minimalist Portfolio — Interactive Behaviors
 * Pure vanilla JavaScript (no external dependencies)
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ------------------------------------------------------------------------
     1. Profile Image Graceful Fallback
     ------------------------------------------------------------------------ */
  function initAvatarFallback() {
    const frame = document.getElementById("avatar-frame");
    const img = document.getElementById("profile-avatar");
    if (!frame || !img) return;

    let triedSecondary = false;
    const fallbackSrc = frame.getAttribute("data-fallback-src");

    function handleImageError() {
      if (!triedSecondary && fallbackSrc) {
        triedSecondary = true;
        img.src = fallbackSrc;
        return;
      }
      frame.classList.add("is-fallback");
    }

    img.addEventListener("error", handleImageError);

    // Handle cached broken state if image already failed before script ran
    if (img.complete && img.naturalWidth === 0) {
      handleImageError();
    }
  }

  function initOrgLogoFallback() {
    const logos = document.querySelectorAll(".org-logo__img");
    logos.forEach((img) => {
      const container = img.closest(".org-logo");
      if (!container) return;

      const hideContainer = () => {
        container.classList.add("is-hidden");
      };

      img.addEventListener("error", hideContainer);
      if (img.complete && img.naturalWidth === 0) {
        hideContainer();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll Progress Indicator
     ------------------------------------------------------------------------ */
  function initScrollProgress() {
    const bar = document.getElementById("scroll-progress-bar");
    if (!bar) return;

    let ticking = false;

    function updateProgress() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
      bar.style.transform = `scaleX(${ratio})`;
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateProgress);
          ticking = true;
        }
      },
      { passive: true }
    );

    window.addEventListener("resize", updateProgress, { passive: true });
    updateProgress();
  }

  /* ------------------------------------------------------------------------
     3. Scroll-Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!elements.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const delay = entry.target.getAttribute("data-reveal-delay");
          if (delay) {
            entry.target.style.transitionDelay = `${delay}ms`;
          }

          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -32px 0px",
      }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. Active Section Highlight in Sticky Navigation
     ------------------------------------------------------------------------ */
  function initScrollSpy() {
    const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
    if (!navLinks.length) return;

    const sections = navLinks
      .map((link) => document.getElementById(link.getAttribute("data-section")))
      .filter(Boolean);

    if (!sections.length) return;

    let ticking = false;

    function updateActiveSection() {
      const headerOffset = 110;
      const scrollPosition = window.scrollY + headerOffset;
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;

      let activeId = "";

      if (nearBottom) {
        activeId = sections[sections.length - 1].id;
      } else {
        for (let i = sections.length - 1; i >= 0; i--) {
          const sectionTop =
            sections[i].getBoundingClientRect().top + window.scrollY;
          if (sectionTop <= scrollPosition) {
            activeId = sections[i].id;
            break;
          }
        }
      }

      navLinks.forEach((link) => {
        const isActive = link.getAttribute("data-section") === activeId;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });

      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateActiveSection);
          ticking = true;
        }
      },
      { passive: true }
    );

    window.addEventListener("resize", updateActiveSection, { passive: true });
    updateActiveSection();
  }

  /* ------------------------------------------------------------------------
     5. Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    }

    toggle.addEventListener("click", function () {
      const isOpen = nav.classList.contains("is-open");
      setOpen(!isOpen);
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest(".nav-link")) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Tactile Press Feedback & Contact Copy Confirmation
     ------------------------------------------------------------------------ */
  function initPressFeedback() {
    if (prefersReducedMotion) return;

    document.addEventListener("pointerdown", function (event) {
      const target = event.target.closest(".pressable");
      if (!target) return;
      target.classList.add("is-pressed");

      const release = () => {
        target.classList.remove("is-pressed");
      };
      window.addEventListener("pointerup", release, { once: true });
      window.addEventListener("pointercancel", release, { once: true });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      const target = event.target.closest(".pressable");
      if (!target) return;

      target.classList.add("is-pressed");
      window.setTimeout(() => {
        target.classList.remove("is-pressed");
      }, 140);
    });
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    // Fallback for local file:// or non-secure contexts
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }

  function initCopyButtons() {
    const buttons = document.querySelectorAll(".copy-chip[data-copy]");
    const liveStatus = document.getElementById("live-status");
    if (!buttons.length) return;

    const resetTimers = new WeakMap();

    buttons.forEach((button) => {
      const badge = button.querySelector(".copy-chip__badge");
      const defaultBadgeText = badge ? badge.textContent : "Copy";

      button.addEventListener("click", async function () {
        const value = button.getAttribute("data-copy");
        if (!value) return;

        try {
          await copyTextToClipboard(value);

          const existingTimer = resetTimers.get(button);
          if (existingTimer) {
            window.clearTimeout(existingTimer);
          }

          button.classList.add("is-copied");
          if (badge) {
            badge.textContent = "Copied";
          }
          if (liveStatus) {
            liveStatus.textContent = `Copied ${value} to clipboard.`;
          }

          const timer = window.setTimeout(() => {
            button.classList.remove("is-copied");
            if (badge) {
              badge.textContent = defaultBadgeText;
            }
          }, 1800);

          resetTimers.set(button, timer);
        } catch (_err) {
          if (badge) {
            badge.textContent = "Failed";
          }
          window.setTimeout(() => {
            if (badge) {
              badge.textContent = defaultBadgeText;
            }
          }, 1800);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Project Image Drawer & Lightbox
     ------------------------------------------------------------------------ */
  function initProjectImageDrawers() {
    const drawers = document.querySelectorAll("[data-drawer]");
    if (!drawers.length) return;

    const lightbox = document.getElementById("image-lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const lightboxCounter = document.getElementById("lightbox-counter");
    const lightboxPrev = document.getElementById("lightbox-prev");
    const lightboxNext = document.getElementById("lightbox-next");
    const lightboxCloseBtn = document.getElementById("lightbox-close");

    let activeItems = [];
    let activeLightboxIndex = 0;
    let lastFocusedEl = null;

    function formatCounter(index, total) {
      const current = String(index + 1).padStart(2, "0");
      const max = String(total).padStart(2, "0");
      return `${current} / ${max}`;
    }

    function renderLightbox(index) {
      if (!lightbox || !activeItems.length) return;
      const total = activeItems.length;
      activeLightboxIndex = (index + total) % total;
      const item = activeItems[activeLightboxIndex];

      if (lightboxImg) {
        lightboxImg.src = item.src;
        lightboxImg.alt = item.alt;
      }
      if (lightboxCaption) {
        lightboxCaption.textContent = item.caption;
      }
      if (lightboxCounter) {
        lightboxCounter.textContent = formatCounter(activeLightboxIndex, total);
      }
    }

    function openLightbox(items, startIndex, triggerEl) {
      if (!lightbox || !items.length) return;
      activeItems = items;
      lastFocusedEl = triggerEl || document.activeElement;
      renderLightbox(startIndex);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      if (lightboxCloseBtn) {
        lightboxCloseBtn.focus();
      }
    }

    function closeLightbox() {
      if (!lightbox || lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.style.overflow = "";
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }

    if (lightbox) {
      lightbox.querySelectorAll("[data-lightbox-close]").forEach((el) => {
        el.addEventListener("click", closeLightbox);
      });

      if (lightboxPrev) {
        lightboxPrev.addEventListener("click", () => {
          renderLightbox(activeLightboxIndex - 1);
        });
      }

      if (lightboxNext) {
        lightboxNext.addEventListener("click", () => {
          renderLightbox(activeLightboxIndex + 1);
        });
      }

      document.addEventListener("keydown", (event) => {
        if (lightbox.hidden) return;
        if (event.key === "Escape") {
          closeLightbox();
        } else if (event.key === "ArrowLeft") {
          renderLightbox(activeLightboxIndex - 1);
        } else if (event.key === "ArrowRight") {
          renderLightbox(activeLightboxIndex + 1);
        }
      });
    }

    drawers.forEach((drawer) => {
      const toggleBtn = drawer.querySelector(".image-drawer__toggle");
      const prevBtn = drawer.querySelector("[data-drawer-prev]");
      const nextBtn = drawer.querySelector("[data-drawer-next]");
      const expandBtns = drawer.querySelectorAll("[data-drawer-expand]");
      const stageBtn = drawer.querySelector("[data-drawer-stage]");
      const openImgTrigger = drawer.querySelector("[data-drawer-open-img]");
      const scrollBox = drawer.querySelector("[data-drawer-scroll]");
      const mainImg = drawer.querySelector("[data-drawer-main-img]");
      const captionEl = drawer.querySelector("[data-drawer-caption]");
      const countEl = drawer.querySelector("[data-drawer-count]");
      const thumbs = Array.from(drawer.querySelectorAll("[data-thumb-index]"));

      if (!thumbs.length) return;

      const items = thumbs.map((thumb) => ({
        src: thumb.getAttribute("data-src") || "",
        alt: thumb.getAttribute("data-alt") || "",
        caption: thumb.getAttribute("data-caption") || "",
      }));

      let currentIndex = 0;

      function setDrawerOpen(open) {
        drawer.classList.toggle("is-open", open);
        if (toggleBtn) {
          toggleBtn.setAttribute("aria-expanded", String(open));
        }
      }

      function selectSlide(index) {
        const total = items.length;
        currentIndex = (index + total) % total;
        const item = items[currentIndex];

        if (mainImg) {
          mainImg.src = item.src;
          mainImg.alt = item.alt;
        }
        if (scrollBox) {
          scrollBox.scrollTop = 0;
        }
        if (captionEl) {
          captionEl.textContent = item.caption;
        }
        if (countEl) {
          countEl.textContent = formatCounter(currentIndex, total);
        }

        thumbs.forEach((thumb, idx) => {
          const isActive = idx === currentIndex;
          thumb.classList.toggle("is-active", isActive);
          thumb.setAttribute("aria-selected", String(isActive));
        });
      }

      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
          setDrawerOpen(!drawer.classList.contains("is-open"));
        });
      }

      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          if (!drawer.classList.contains("is-open")) {
            setDrawerOpen(true);
          }
          selectSlide(currentIndex - 1);
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          if (!drawer.classList.contains("is-open")) {
            setDrawerOpen(true);
          }
          selectSlide(currentIndex + 1);
        });
      }

      thumbs.forEach((thumb, idx) => {
        thumb.addEventListener("click", () => {
          selectSlide(idx);
        });
      });

      if (stageBtn) {
        stageBtn.addEventListener("click", () => {
          openLightbox(items, currentIndex, stageBtn);
        });
      }

      if (openImgTrigger) {
        openImgTrigger.addEventListener("click", () => {
          openLightbox(items, currentIndex, openImgTrigger);
        });
      }

      expandBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          openLightbox(items, currentIndex, btn);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Initialize on DOM Ready
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    initAvatarFallback();
    initOrgLogoFallback();
    initScrollProgress();
    initScrollReveal();
    initScrollSpy();
    initMobileNav();
    initPressFeedback();
    initCopyButtons();
    initProjectImageDrawers();
  });
})();
