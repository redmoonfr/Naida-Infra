(() => {
  "use strict";

  // Target launch: 21 December 2026, 00:00:00 IST (+05:30)
  const LAUNCH_DATE_ISO = "2026-12-21T00:00:00+05:30";
  const BUILD_START_ISO = "2026-11-21T00:00:00+05:30";

  const launchTime = new Date(LAUNCH_DATE_ISO).getTime();
  const buildStartTime = new Date(BUILD_START_ISO).getTime();

  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const progressFillEl = document.getElementById("progressFill");
  const progressPercentEl = document.getElementById("progressPercent");
  const launchedBannerEl = document.getElementById("launchedBanner");
  const countdownGridEl = document.getElementById("countdownGrid");

  const pad = (value) => String(value).padStart(2, "0");

  let timerId = null;

  function updateCountdown() {
    const now = Date.now();
    const diff = launchTime - now;

    if (diff <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      progressFillEl.style.width = "100%";
      progressPercentEl.textContent = "100%";

      if (launchedBannerEl) {
        launchedBannerEl.hidden = false;
      }
      if (countdownGridEl) {
        countdownGridEl.setAttribute("aria-label", "Launch date reached");
      }
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);

    const totalWindow = Math.max(1, launchTime - buildStartTime);
    const elapsed = Math.min(totalWindow, Math.max(0, now - buildStartTime));
    const progress = Math.min(99.9, Math.max(5, (elapsed / totalWindow) * 100));
    const rounded = progress.toFixed(1);

    progressFillEl.style.width = `${rounded}%`;
    progressPercentEl.textContent = `${rounded}%`;
  }

  updateCountdown();
  timerId = window.setInterval(updateCountdown, 1000);

  // --------------------------------------------------------------------------
  // One-click .ics Calendar Reminder (100% static client-side)
  // --------------------------------------------------------------------------
  const saveCalendarBtn = document.getElementById("saveCalendarBtn");

  if (saveCalendarBtn) {
    saveCalendarBtn.addEventListener("click", () => {
      const icsLines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Naida Infra//Launch Reminder//EN",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:naida-infra-launch-20261221@naidainfra",
        "DTSTAMP:20261213T110000Z",
        "DTSTART;VALUE=DATE:20261221",
        "DTEND;VALUE=DATE:20261222",
        "SUMMARY:Naida Infra Official Launch",
        "DESCRIPTION:Naida Infra — Architecture & Infrastructure, 3D Front Elevation, and Interior Designing studio launches today.",
        "STATUS:CONFIRMED",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([icsLines], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "naida-infra-launch-2026-12-21.ics";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

  // --------------------------------------------------------------------------
  // Static-Safe Notify Form (persists locally; ready for Formspree/EmailJS)
  // --------------------------------------------------------------------------
  const STORAGE_KEY = "naida_infra_notify_email";
  const notifyForm = document.getElementById("notifyForm");
  const emailInput = document.getElementById("emailInput");
  const formMessage = document.getElementById("formMessage");

  function setFormFeedback(text, state) {
    if (!formMessage) return;
    formMessage.textContent = text;
    formMessage.className = "notify-form__message";
    if (state) {
      formMessage.classList.add(`notify-form__message--${state}`);
    }
  }

  try {
    const savedEmail = window.localStorage.getItem(STORAGE_KEY);
    if (savedEmail && emailInput) {
      emailInput.value = savedEmail;
      setFormFeedback(
        `Registered for launch updates (${savedEmail}). See you on 21 December 2026.`,
        "success"
      );
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }

  if (notifyForm && emailInput) {
    notifyForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = emailInput.value.trim();
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!isValid) {
        setFormFeedback("Please enter a valid email address.", "error");
        emailInput.focus();
        return;
      }

      try {
        window.localStorage.setItem(STORAGE_KEY, email);
      } catch {
        // Ignore storage access errors
      }

      setFormFeedback(
        `Thank you! ${email} is saved for our 21 December 2026 launch alert.`,
        "success"
      );
    });
  }

  // --------------------------------------------------------------------------
  // Subtle Architectural Tilt on Logo Stage
  // --------------------------------------------------------------------------
  const emblemStage = document.getElementById("emblemStage");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (emblemStage && !prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
    emblemStage.addEventListener("mousemove", (event) => {
      const rect = emblemStage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      const rotateX = (-y * 6).toFixed(2);
      const rotateY = (x * 6).toFixed(2);
      emblemStage.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    emblemStage.addEventListener("mouseleave", () => {
      emblemStage.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
  }
})();
