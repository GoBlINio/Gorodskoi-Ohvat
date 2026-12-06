document.addEventListener("DOMContentLoaded", () => {
  initHeaderAndNav();
  initCasesSlider();
  initServiceButtons();
  initAuditForm();
});

/**
 * Инициализация фиксированной шапки, мобильного меню и подсветки активного раздела.
 */
function initHeaderAndNav() {
  const header = document.getElementById("header");
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));
  const ctaLink = document.querySelector(".nav__cta");

  const setMenuOpen = (isOpen) => {
    burger.classList.toggle("is-open", isOpen);
    nav.classList.toggle("is-open", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
    burger.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  };

  burger.addEventListener("click", () => {
    const isOpen = !nav.classList.contains("is-open");
    setMenuOpen(isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  if (ctaLink) {
    ctaLink.addEventListener("click", () => setMenuOpen(false));
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setMenuOpen(false);
      burger.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      nav.classList.contains("is-open") &&
      !nav.contains(event.target) &&
      !burger.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Подсветка активной ссылки при прокрутке
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === activeId);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

/**
 * Слайдер кейсов с кнопками, точками, счётчиком и поддержкой свайпов.
 */
function initCasesSlider() {
  const slider = document.getElementById("casesSlider");
  const track = document.getElementById("casesTrack");
  const prevBtn = document.getElementById("casePrev");
  const nextBtn = document.getElementById("caseNext");
  const dots = Array.from(document.querySelectorAll(".slider-dot"));
  const counter = document.getElementById("casesCounter");

  if (!slider || !track) return;

  const slidesCount = track.children.length;
  let currentIndex = 0;
  let touchStartX = 0;

  const renderSlide = (index) => {
    currentIndex = (index + slidesCount) % slidesCount;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    dots.forEach((dot, idx) => {
      const isActive = idx === currentIndex;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", String(isActive));
    });

    if (counter) {
      const currentFormatted = String(currentIndex + 1).padStart(2, "0");
      const totalFormatted = String(slidesCount).padStart(2, "0");
      counter.textContent = `${currentFormatted} / ${totalFormatted}`;
    }
  };

  prevBtn?.addEventListener("click", () => renderSlide(currentIndex - 1));
  nextBtn?.addEventListener("click", () => renderSlide(currentIndex + 1));

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const targetIndex = Number(dot.dataset.slide);
      if (!Number.isNaN(targetIndex)) {
        renderSlide(targetIndex);
      }
    });
  });

  // Свайп на мобильных и планшетах
  slider.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  slider.addEventListener(
    "touchend",
    (event) => {
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 45) {
        renderSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    },
    { passive: true }
  );

  // Навигация с клавиатуры
  slider.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      renderSlide(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      renderSlide(currentIndex + 1);
    }
  });

  renderSlide(0);
}

/**
 * Автоподстановка выбранной услуги в форму заявки при клике из блока услуг.
 */
function initServiceButtons() {
  const serviceSelect = document.getElementById("clientService");
  const serviceButtons = document.querySelectorAll(".service-cta");
  const nameInput = document.getElementById("clientName");

  if (!serviceSelect || serviceButtons.length === 0) return;

  serviceButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosenService = btn.dataset.service;
      if (chosenService) {
        serviceSelect.value = chosenService;
      }
      if (nameInput) {
        setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
      }
    });
  });
}

/**
 * Клиентская валидация и обработка формы заявки на бесплатный аудит.
 */
function initAuditForm() {
  const form = document.getElementById("auditForm");
  if (!form) return;

  const nameInput = document.getElementById("clientName");
  const phoneInput = document.getElementById("clientPhone");
  const emailInput = document.getElementById("clientEmail");
  const serviceInput = document.getElementById("clientService");
  const projectInput = document.getElementById("clientProject");
  const consentInput = document.getElementById("clientConsent");

  const errorName = document.getElementById("errorName");
  const errorPhone = document.getElementById("errorPhone");
  const errorEmail = document.getElementById("errorEmail");
  const errorConsent = document.getElementById("errorConsent");

  const successBox = document.getElementById("formSuccess");
  const ticketNumber = document.getElementById("ticketNumber");
  const successDetails = document.getElementById("formSuccessDetails");

  const setFieldError = (input, errorEl, message) => {
    if (input) {
      input.classList.toggle("is-invalid", Boolean(message));
    }
    if (errorEl) {
      errorEl.textContent = message;
    }
  };

  const validate = () => {
    let isValid = true;

    const nameVal = nameInput.value.trim();
    if (nameVal.length < 2) {
      setFieldError(nameInput, errorName, "Укажите имя (минимум 2 символа).");
      isValid = false;
    } else {
      setFieldError(nameInput, errorName, "");
    }

    const phoneDigits = phoneInput.value.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setFieldError(phoneInput, errorPhone, "Введите корректный номер телефона (от 10 цифр).");
      isValid = false;
    } else {
      setFieldError(phoneInput, errorPhone, "");
    }

    const emailVal = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(emailVal)) {
      setFieldError(emailInput, errorEmail, "Введите корректный адрес электронной почты.");
      isValid = false;
    } else {
      setFieldError(emailInput, errorEmail, "");
    }

    if (!consentInput.checked) {
      setFieldError(null, errorConsent, "Необходимо согласие на обработку персональных данных.");
      isValid = false;
    } else {
      setFieldError(null, errorConsent, "");
    }

    return isValid;
  };

  [nameInput, phoneInput, emailInput].forEach((input) => {
    input.addEventListener("input", () => {
      if (input.classList.contains("is-invalid")) {
        validate();
      }
    });
  });

  consentInput.addEventListener("change", () => {
    if (consentInput.checked) {
      setFieldError(null, errorConsent, "");
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validate()) {
      successBox.hidden = true;
      return;
    }

    const randomTicket = Math.floor(1000 + Math.random() * 9000);
    const name = nameInput.value.trim();
    const service = serviceInput.value;
    const project = projectInput.value.trim();

    ticketNumber.textContent = String(randomTicket);
    successDetails.textContent = project
      ? `${name}, мы подготовим бесплатный аудит («${service}») для проекта «${project}» и свяжемся с вами в течение 24 часов.`
      : `${name}, мы подготовим бесплатный аудит по направлению «${service}» и свяжемся с вами в течение 24 часов.`;

    successBox.hidden = false;
    form.reset();
  });
}
