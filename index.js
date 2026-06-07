document.addEventListener("DOMContentLoaded", () => {
  const dropdownButton = document.getElementById("explore-dropdown-button");
  const dropdownMenu = document.getElementById("explore-menu");
  const themeCheckbox = document.getElementById("theme-toggle-checkbox");
  const themeIcon = document.getElementById("theme-icon");
  const heroButton = document.querySelector(".hero-button");
  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpParticipants = document.getElementById("rsvp-participants");
  const rsvpCount = document.getElementById("rsvp-count");
  const modal = document.getElementById("success-modal");
  const modalText = document.getElementById("modal-text");
  const modalImage = document.getElementById("modal-image");
  const closeModalButton = document.getElementById("close-modal");
  const countdownTime = document.getElementById("time");

  const fields = {
    name: {
      input: document.getElementById("rsvp-name"),
      error: document.getElementById("rsvp-name-error"),
      message: "Please enter your name."
    },
    email: {
      input: document.getElementById("rsvp-email"),
      error: document.getElementById("rsvp-email-error"),
      message: "Please enter a valid email address."
    },
    state: {
      input: document.getElementById("rsvp-state"),
      error: document.getElementById("rsvp-state-error"),
      message: "Please enter your home state."
    }
  };

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const eventDate = new Date("2026-12-31T19:00:00").getTime();
  let participantCount = 3;
  let modalAutoCloseId = null;
  let modalAnimationId = null;
  let modalRotation = 0;

  const setDropdownOpen = (isOpen) => {
    dropdownMenu.classList.toggle("is-open", isOpen);
    dropdownButton.setAttribute("aria-expanded", String(isOpen));
  };

  const applyTheme = (theme) => {
    const isDark = theme === "dark";

    document.body.classList.toggle("dark-mode", isDark);
    themeCheckbox.checked = isDark;
    themeIcon.textContent = isDark ? "☀️" : "🌙";
    themeCheckbox.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    localStorage.setItem("theme", theme);
  };

  const showError = (field, message) => {
    field.input.classList.add("error");
    field.input.classList.remove("valid");
    field.input.setAttribute("aria-invalid", "true");
    field.error.textContent = message;
  };

  const showValid = (field) => {
    field.input.classList.remove("error");
    field.input.classList.add("valid");
    field.input.setAttribute("aria-invalid", "false");
    field.error.textContent = "";
  };

  const validateField = (fieldName) => {
    const field = fields[fieldName];
    const value = field.input.value.trim();

    if (value === "") {
      showError(field, field.message);
      return false;
    }

    if (fieldName === "email" && !emailPattern.test(value)) {
      showError(field, field.message);
      return false;
    }

    showValid(field);
    return true;
  };

  const validateForm = () => {
    const isNameValid = validateField("name");
    const isEmailValid = validateField("email");
    const isStateValid = validateField("state");

    return isNameValid && isEmailValid && isStateValid;
  };

  const clearForm = () => {
    Object.values(fields).forEach((field) => {
      field.input.value = "";
      field.input.classList.remove("error", "valid");
      field.input.setAttribute("aria-invalid", "false");
      field.error.textContent = "";
    });
  };

  const addParticipant = (person) => {
    const newParticipant = document.createElement("p");
    newParticipant.textContent = `${person.name} from ${person.state} has RSVP'd.`;
    rsvpParticipants.appendChild(newParticipant);

    participantCount += 1;
    rsvpCount.textContent = `${participantCount} people have RSVP'd to this event!`;
  };

  const stopModalTimers = () => {
    clearTimeout(modalAutoCloseId);
    clearInterval(modalAnimationId);
    modalAutoCloseId = null;
    modalAnimationId = null;
    modalImage.style.transform = "rotate(0deg)";
  };

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    stopModalTimers();
  };

  const animateModalImage = () => {
    modalRotation = modalRotation === 0 ? -8 : 0;
    modalImage.style.transform = `rotate(${modalRotation}deg)`;
  };

  const openModal = (person) => {
    stopModalTimers();
    modalText.textContent = `Thanks for RSVPing, ${person.name}. We can't wait to welcome you aboard!`;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    closeModalButton.focus();

    modalAnimationId = setInterval(animateModalImage, 450);
    modalAutoCloseId = setTimeout(closeModal, 5000);
  };

  const updateCountdown = () => {
    const now = Date.now();
    const remaining = eventDate - now;

    if (remaining <= 0) {
      countdownTime.textContent = "The event is live!";
      return;
    }

    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

    countdownTime.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
  };

  dropdownButton.addEventListener("click", () => {
    const isOpen = dropdownButton.getAttribute("aria-expanded") === "true";
    setDropdownOpen(!isOpen);
  });

  dropdownMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setDropdownOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    const clickedInsideDropdown = event.target.closest(".dropdown");

    if (!clickedInsideDropdown) {
      setDropdownOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setDropdownOpen(false);
      closeModal();
    }
  });

  themeCheckbox.addEventListener("change", () => {
    applyTheme(themeCheckbox.checked ? "dark" : "light");
  });

  heroButton.addEventListener("click", () => {
    document.getElementById("rsvp").scrollIntoView({ behavior: "smooth" });
  });

  Object.keys(fields).forEach((fieldName) => {
    fields[fieldName].input.addEventListener("input", () => {
      validateField(fieldName);
    });
  });

  rsvpForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateForm()) {
      const firstInvalidField = rsvpForm.querySelector('[aria-invalid="true"]');
      firstInvalidField.focus();
      return;
    }

    const person = {
      name: fields.name.input.value.trim(),
      email: fields.email.input.value.trim(),
      state: fields.state.input.value.trim()
    };

    addParticipant(person);
    openModal(person);
    clearForm();
  });

  closeModalButton.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  applyTheme(localStorage.getItem("theme") || "light");
  setDropdownOpen(false);
  updateCountdown();
  setInterval(updateCountdown, 1000);
});
