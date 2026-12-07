const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = [...document.querySelectorAll(".nav-link")];

// Mobile navigation
if (menuToggle && navMenu) {
  const closeMenu = () => {
    menuToggle.classList.remove("open");
    navMenu.classList.remove("open");
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.classList.toggle("open");
    navMenu.classList.toggle("open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
  });
}

// Header shadow
if (header) {
  const updateHeader = () => {
    header.classList.toggle("scrolled", window.scrollY > 12);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

// Reveal sections and cards
const revealItems = [...document.querySelectorAll(".reveal")];

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -35px" }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

// Active navigation
const sections = [...document.querySelectorAll("main section[id]")];

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navLinks.forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${entry.target.id}`
          );
        });
      });
    },
    { rootMargin: "-32% 0px -58% 0px", threshold: 0 }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

// Certificate filters
const filterButtons = [...document.querySelectorAll(".filter-button")];
const certificateCards = [...document.querySelectorAll(".certificate-card")];

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter || "all";

    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    certificateCards.forEach((card) => {
      const shouldShow =
        filter === "all" ||
        card.dataset.category === filter ||
        (filter === "seminar" && card.dataset.category === "seminar");

      card.hidden = !shouldShow;
    });
  });
});

filterButtons.forEach((button) => {
  button.setAttribute(
    "aria-pressed",
    String(button.classList.contains("active"))
  );
});

// Gallery carousels
document.querySelectorAll("[data-carousel]").forEach((carouselCard) => {
  const carousel = carouselCard.querySelector(".carousel");
  if (!carousel) return;

  const track = carousel.querySelector(".carousel-track");
  const slides = [...carousel.querySelectorAll(".carousel-slide")];
  const previousButton = carousel.querySelector(".previous");
  const nextButton = carousel.querySelector(".next");
  const pauseButton = carousel.querySelector(".carousel-pause");

  if (!track || slides.length === 0) return;

  let currentIndex = 0;
  let isPaused = reduceMotion;
  let intervalId = null;
  let touchStartX = 0;

  const showSlide = (index) => {
    currentIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === currentIndex;
      slide.classList.toggle("active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });
  };

  const stopAutoSlide = () => {
    if (intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  };

  const startAutoSlide = () => {
    stopAutoSlide();

    if (!isPaused && !reduceMotion && slides.length > 1) {
      intervalId = window.setInterval(() => {
        showSlide(currentIndex + 1);
      }, 4200);
    }
  };

  const updatePauseButton = () => {
    if (!pauseButton) return;

    pauseButton.textContent = isPaused ? "▶" : "Ⅱ";
    pauseButton.setAttribute(
      "aria-label",
      isPaused
        ? "Start automatic gallery slideshow"
        : "Pause automatic gallery slideshow"
    );
  };

  previousButton?.addEventListener("click", () => {
    showSlide(currentIndex - 1);
  });

  nextButton?.addEventListener("click", () => {
    showSlide(currentIndex + 1);
  });

  pauseButton?.addEventListener("click", () => {
    isPaused = !isPaused;
    updatePauseButton();
    isPaused ? stopAutoSlide() : startAutoSlide();
  });

  carousel.setAttribute("tabindex", "0");

  carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showSlide(currentIndex - 1);
    if (event.key === "ArrowRight") showSlide(currentIndex + 1);
  });

  carousel.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  carousel.addEventListener(
    "touchend",
    (event) => {
      const distance =
        touchStartX - event.changedTouches[0].clientX;

      if (Math.abs(distance) > 45) {
        showSlide(currentIndex + (distance > 0 ? 1 : -1));
      }
    },
    { passive: true }
  );

  carousel.addEventListener("mouseenter", stopAutoSlide);
  carousel.addEventListener("mouseleave", startAutoSlide);
  carousel.addEventListener("focusin", stopAutoSlide);
  carousel.addEventListener("focusout", startAutoSlide);

  showSlide(0);
  updatePauseButton();
  startAutoSlide();
});

// Contact form
const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameInput = contactForm.elements.name;
    const emailInput = contactForm.elements.email;
    const messageInput = contactForm.elements.message;
    const fields = [nameInput, emailInput, messageInput];
    let firstInvalidField = null;

    fields.forEach((field) => {
      const isValid = field.checkValidity();
      field.classList.toggle("invalid", !isValid);
      field.setAttribute("aria-invalid", String(!isValid));

      if (!isValid && !firstInvalidField) {
        firstInvalidField = field;
      }
    });

    if (firstInvalidField) {
      firstInvalidField.focus();
      return;
    }

    const subject = encodeURIComponent(
      `Portfolio inquiry from ${nameInput.value.trim()}`
    );

    const body = encodeURIComponent(
      `Name: ${nameInput.value.trim()}\n` +
      `Email: ${emailInput.value.trim()}\n\n` +
      `Message:\n${messageInput.value.trim()}`
    );

    window.location.href =
      `mailto:tayhidofficial@gmail.com?subject=${subject}&body=${body}`;
  });

  ["name", "email", "message"].forEach((fieldName) => {
    const field = contactForm.elements[fieldName];
    if (!field) return;

    field.addEventListener("input", () => {
      if (field.checkValidity()) {
        field.classList.remove("invalid");
        field.setAttribute("aria-invalid", "false");
      }
    });
  });
}

// Copyright year
const copyrightYear = document.querySelector("#copyright-year");

if (copyrightYear) {
  copyrightYear.textContent = new Date().getFullYear();
}

// Duplicate social rail items for seamless scrolling
const socialTrack = document.querySelector(".social-track");
const socialSet = document.querySelector(".social-set");

if (socialTrack && socialSet) {
  const duplicateExists =
    socialTrack.querySelectorAll(".social-set").length > 1;

  if (!duplicateExists) {
    const duplicateSet = socialSet.cloneNode(true);
    duplicateSet.setAttribute("aria-hidden", "true");

    duplicateSet.querySelectorAll("a").forEach((link) => {
      link.setAttribute("tabindex", "-1");
    });

    socialTrack.appendChild(duplicateSet);
  }
}

// Desktop card tilt
const supportsTilt =
  !reduceMotion &&
  window.matchMedia("(pointer: fine)").matches;

if (supportsTilt) {
  document
    .querySelectorAll(
      ".content-card, .education-card, .certificate-card, .project-card, .social-tile"
    )
    .forEach((card) => {
      card.classList.add("tilt-card");

      card.addEventListener("pointermove", (event) => {
        if (card.hidden) return;

        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        card.style.transform =
          `perspective(900px) ` +
          `rotateX(${y * -5}deg) ` +
          `rotateY(${x * 5}deg) ` +
          `translateY(-4px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
}

// Hide broken fallback publication images
document
  .querySelectorAll("img[data-local-image]")
  .forEach((image) => {
    image.addEventListener(
      "error",
      () => {
        image.hidden = true;
      },
      { once: true }
    );
  });
