(() => {
  "use strict";

  // Replace with your business contact email.
  const OWNER_EMAIL = "YOUR_BUSINESS_EMAIL";

  // Keep false until premium delivery is ready.
  const PAYMENTS_ENABLED = false;

  const plans = {
    resume_pro: {
      name: "Resume Pro",
      amount: 29
    },
    career_studio: {
      name: "Career Studio",
      amount: 49
    },
    complete_kit: {
      name: "Complete Kit",
      amount: 99
    }
  };

  const $ = id => document.getElementById(id);

  const dialog = $("paymentDialog");
  const form = $("paymentForm");
  const result = $("paymentResult");

  if (!dialog || !form || !result) return;

  let selectedPlan = null;

  function emailConfigured() {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      OWNER_EMAIL
    );
  }

  function openCheckout(planId) {
    const plan = plans[planId];

    if (!plan) return;

    selectedPlan = { id: planId, ...plan };

    $("selectedPlanName").textContent = plan.name;
    $("selectedPlanAmount").textContent =
      `₹${plan.amount}`;

    form.reset();
    result.hidden = true;
    result.replaceChildren();

    const ready = PAYMENTS_ENABLED && emailConfigured();

    const qrSection = dialog.querySelector(".qr-section");

    if (qrSection) {
      qrSection.hidden = !ready;
    }

    form.hidden = !ready;

    if (!ready) {
      result.hidden = false;
      result.textContent =
        "Checkout preview: payments are not enabled yet. " +
        "Please do not send money.";
    }

    if (!dialog.open) {
      dialog.showModal();
    }
  }

  window.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;

    const button = event.target.closest("[data-pay-plan]");

    if (!button || !plans[button.dataset.payPlan]) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    openCheckout(button.dataset.payPlan);
  }, true);

  $("closePayment")?.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("close", () => {
    selectedPlan = null;
  });

  form.addEventListener("submit", event => {
    event.preventDefault();

    if (!selectedPlan || !PAYMENTS_ENABLED ||
        !emailConfigured()) return;

    const name = $("customerName").value.trim();
    const reference =
      $("transactionReference").value.trim();

    result.hidden = false;
    result.replaceChildren();

    if (!name || !/^[a-zA-Z0-9-]{6,40}$/.test(reference)) {
      result.textContent =
        "Please enter your name and a valid transaction reference.";
      return;
    }

    const subject =
      `Placement Studio - ${selectedPlan.name}`;

    const message = [
      "Placement Studio Payment Confirmation",
      "",
      `Customer: ${name}`,
      `Plan: ${selectedPlan.name}`,
      `Amount: INR ${selectedPlan.amount}`,
      `Transaction reference: ${reference}`,
      "",
      "Please verify my payment and confirm my purchase."
    ].join("\n");

    const heading = document.createElement("strong");
    heading.textContent = "Confirmation request ready";

    const details = document.createElement("p");
    details.textContent =
      `${selectedPlan.name} · ₹${selectedPlan.amount}`;

    const link = document.createElement("a");
    link.className = "btn payment-submit";
    link.textContent = "Send Confirmation Email";

    link.href =
      `mailto:${OWNER_EMAIL}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(message)}`;

    const note = document.createElement("p");
    note.textContent =
      "Send this email to request manual verification. " +
      "Payment is not automatically confirmed.";

    result.append(heading, details, link, note);
  });
})();
