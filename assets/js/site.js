(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* pointer tilt on the hero glass, transform only */
  const tilt = document.querySelector("[data-tilt]");
  if (tilt && finePointer.matches && !reduceMotion.matches) {
    let frame = 0;
    let nextX = 0;
    let nextY = 0;
    const draw = () => {
      frame = 0;
      tilt.style.setProperty("--ry", nextX.toFixed(2) + "deg");
      tilt.style.setProperty("--rx", nextY.toFixed(2) + "deg");
    };
    tilt.addEventListener(
      "pointermove",
      (event) => {
        const box = tilt.getBoundingClientRect();
        nextX = ((event.clientX - box.left) / box.width - 0.5) * 7;
        nextY = ((event.clientY - box.top) / box.height - 0.5) * -7;
        if (!frame) frame = window.requestAnimationFrame(draw);
      },
      { passive: true }
    );
    const reset = () => {
      nextX = 0;
      nextY = 0;
      if (!frame) frame = window.requestAnimationFrame(draw);
    };
    tilt.addEventListener("pointerleave", reset);
    tilt.addEventListener("pointercancel", reset);
  }

  /* a short haptic on every control, where the device has one */
  let lastBuzz = 0;
  document.addEventListener(
    "pointerdown",
    (event) => {
      const control = event.target.closest("a, button");
      if (!control || control.hasAttribute("disabled") || !("vibrate" in navigator)) return;
      const now = Date.now();
      if (now - lastBuzz < 90) return;
      lastBuzz = now;
      navigator.vibrate(6);
    },
    { passive: true }
  );

  /* touch sheen where a finger lands */
  const pressables = document.querySelectorAll(".project, .index, .app-band, .dock, .hero__figure, .btn");
  pressables.forEach((element) => {
    let timer = 0;
    element.addEventListener(
      "pointerdown",
      (event) => {
        const box = element.getBoundingClientRect();
        element.style.setProperty("--px", event.clientX - box.left + "px");
        element.style.setProperty("--py", event.clientY - box.top + "px");
        element.classList.add("is-touched");
        window.clearTimeout(timer);
        timer = window.setTimeout(() => element.classList.remove("is-touched"), 520);
      },
      { passive: true }
    );
  });

  /* reveal below the fold, visible with scripting off */
  const reveals = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    reveals.forEach((item) => item.classList.add("is-in"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    reveals.forEach((item) => revealObserver.observe(item));
  }

  /* dock marks the section in view */
  const dockLinks = Array.from(document.querySelectorAll(".dock__item"));
  const dockSections = dockLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  if ("IntersectionObserver" in window && dockSections.length) {
    const visible = new Map();
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let best = "";
        let score = 0;
        visible.forEach((ratio, id) => {
          if (ratio > score) {
            score = ratio;
            best = id;
          }
        });
        dockLinks.forEach((link) => {
          const on = best && link.getAttribute("href") === "#" + best;
          if (on) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: [0, 0.2, 0.5, 1] }
    );
    dockSections.forEach((section) => spy.observe(section));
  }

  /* install, with an honest fallback */
  let deferredPrompt = null;
  const installButton = document.querySelector("[data-install]");
  const installStatus = document.querySelector(".app-band__status");
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
  });

  if (installButton) {
    if (standalone) {
      installButton.textContent = "Installed";
      installButton.setAttribute("disabled", "");
    }
    installButton.addEventListener("click", async () => {
      if (!installStatus) return;
      if (deferredPrompt) {
        deferredPrompt.prompt();
        try {
          const choice = await deferredPrompt.userChoice;
          installStatus.textContent =
            choice.outcome === "accepted" ? "Installing now. It will open without the browser." : "No install. You can try again from the browser menu.";
        } catch (error) {
          installStatus.textContent = "The install prompt closed. Use the browser menu to add it.";
        }
        deferredPrompt = null;
        return;
      }
      installStatus.textContent =
        location.protocol === "file:"
          ? "You are already in the Android app."
          : 'Open the browser menu and choose "Install app" or "Add to Home screen".';
    });
  }

  /* offline shell */
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }

  /* keep the tilt and sheen honest if the preference changes */
  reduceMotion.addEventListener?.("change", (event) => {
    if (event.matches) tilt?.style.removeProperty("--rx");
  });
})();