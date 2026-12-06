// PriceWise – Pricing Cards (vanilla JavaScript)
document.addEventListener("DOMContentLoaded", function () {
  const YEARLY_DISCOUNT = 0.2; // 20% off when billed yearly
  let isYearly = false;

  // ===== 1. Mobile navigation =====
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuToggle.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", open);
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuToggle.addEventListener("click", function () {
    setMenu(!nav.classList.contains("is-open"));
  });

  // ===== 2. Smooth scrolling (also closes the mobile menu) =====
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
      setMenu(false);
    });
  });

  // Highlight the nav link of the section currently in view
  const navLinks = document.querySelectorAll(".nav-link");
  const sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function (l) {
          l.classList.toggle("is-active", l.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["home", "why", "pricing", "contact"].forEach(function (id) {
    sectionObserver.observe(document.getElementById(id));
  });

  // ===== 3. Monthly / Yearly billing toggle =====
  const billingSwitch = document.getElementById("billingSwitch");
  const labelMonthly = document.getElementById("labelMonthly");
  const labelYearly = document.getElementById("labelYearly");
  const discountNote = document.getElementById("discountNote");
  const cards = document.querySelectorAll(".card");

  function formatPrice(n) {
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
  }

  function updatePrices() {
    cards.forEach(function (card, index) {
      const monthly = Number(card.dataset.monthly);
      const amount = card.querySelector(".price-amount");
      const period = card.querySelector(".price-period");
      const note = card.querySelector(".billed-note");

      // Fade the old price out, swap the text, fade the new price in
      amount.classList.add("is-changing");
      setTimeout(function () {
        if (isYearly) {
          const perMonth = monthly * (1 - YEARLY_DISCOUNT);
          const perYear = perMonth * 12;
          amount.textContent = formatPrice(perMonth);
          note.textContent = "Billed $" + formatPrice(perYear) + " yearly (save $" + formatPrice(monthly * 12 - perYear) + ")";
        } else {
          amount.textContent = monthly;
          note.textContent = "Billed monthly";
        }
        period.textContent = "/month";
        amount.classList.remove("is-changing");
      }, 200 + index * 60);
    });
  }

  billingSwitch.addEventListener("click", function () {
    isYearly = !isYearly;
    billingSwitch.setAttribute("aria-checked", isYearly);
    billingSwitch.setAttribute("aria-label", isYearly ? "Switch to monthly billing" : "Switch to yearly billing");
    labelMonthly.classList.toggle("is-active", !isYearly);
    labelYearly.classList.toggle("is-active", isYearly);
    discountNote.textContent = isYearly
      ? "You are saving 20% with yearly billing."
      : "Switch to yearly billing and save 20% on every plan.";
    updatePrices();
  });
  // Clicking the text labels also changes the billing period
  labelMonthly.addEventListener("click", function () { if (isYearly) billingSwitch.click(); });
  labelYearly.addEventListener("click", function () { if (!isYearly) billingSwitch.click(); });

  // ===== 4. Confirmation modal =====
  const modal = document.getElementById("modal");
  const modalConfirm = document.getElementById("modalConfirm");
  const modalSuccess = document.getElementById("modalSuccess");
  const modalPlan = document.getElementById("modalPlan");
  const successText = document.getElementById("successText");
  let selectedPlan = "";
  let lastFocused = null;

  function openModal(card) {
    const monthly = Number(card.dataset.monthly);
    const price = isYearly ? monthly * (1 - YEARLY_DISCOUNT) : monthly;
    selectedPlan = card.dataset.plan;
    modalPlan.textContent = selectedPlan + " Plan – $" + formatPrice(price) + "/month (" + (isYearly ? "billed yearly" : "billed monthly") + ")";
    modalConfirm.hidden = false;
    modalSuccess.hidden = true;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("modalContinue").focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll(".plan-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { openModal(btn.closest(".card")); });
  });
  modal.querySelectorAll("[data-close]").forEach(function (el) {
    el.addEventListener("click", closeModal);
  });
  document.getElementById("modalContinue").addEventListener("click", function () {
    successText.textContent = "You selected the " + selectedPlan + " Plan. This is a demo, so no payment was made.";
    modalConfirm.hidden = true;
    modalSuccess.hidden = false;
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });

  // ===== 5. FAQ accordion (one open at a time) =====
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    const question = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");

    question.addEventListener("click", function () {
      const willOpen = !item.classList.contains("is-open");
      // Close all items first
      faqItems.forEach(function (other) {
        other.classList.remove("is-open");
        other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
        other.querySelector(".faq-answer").style.maxHeight = null;
      });
      if (willOpen) {
        item.classList.add("is-open");
        question.setAttribute("aria-expanded", "true");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });

  // ===== 6. Entrance animations when elements scroll into view =====
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealItems.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 120 + "ms, " + (i % 3) * 120 + "ms, 0s, 0s";
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // ===== 7. Footer year =====
  document.getElementById("year").textContent = new Date().getFullYear();
});
