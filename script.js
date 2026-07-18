const navToggle = document.getElementById("nav-toggle");
const navLinks = document.getElementById("nav-links");

if (navToggle && navLinks) {
  const closeMenu = () => {
    navLinks.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  };
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
  document.addEventListener("click", (event) => {
    if (!navLinks.classList.contains("is-open")) return;
    if (navLinks.contains(event.target) || navToggle.contains(event.target)) return;
    closeMenu();
  });
}

const revealEls = document.querySelectorAll("[data-reveal]");

if ("IntersectionObserver" in window && revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const allVideos = document.querySelectorAll("video");

// Hero video starts as a contained, rounded frame and opens to full-bleed
// over the first ~70% of viewport height of scrolling. Reduced-motion
// users get it fully open immediately (see CSS fallback + explicit set below).
const heroEl = document.querySelector(".hero");
if (heroEl) {
  if (reduceMotion) {
    heroEl.style.setProperty("--reveal", "1");
  } else {
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    let ticking = false;
    const updateReveal = () => {
      const distance = Math.max(window.innerHeight * 0.7, 320);
      const progress = Math.min(Math.max(window.scrollY / distance, 0), 1);
      heroEl.style.setProperty("--reveal", String(easeOutCubic(progress)));
      ticking = false;
    };
    updateReveal();
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(updateReveal);
          ticking = true;
        }
      },
      { passive: true }
    );
  }
}

if (reduceMotion) {
  allVideos.forEach((v) => {
    v.removeAttribute("autoplay");
    v.pause();
  });
} else {
  const heroVideo = document.querySelector(".hero-media video");
  if (heroVideo) heroVideo.play().catch(() => {});

  const lazyVideos = document.querySelectorAll(".examples-grid video");
  if ("IntersectionObserver" in window && lazyVideos.length) {
    const vio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting) {
            if (!video.dataset.loaded) {
              video.load();
              video.dataset.loaded = "true";
            }
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.25 }
    );
    lazyVideos.forEach((v) => vio.observe(v));
  }
}
