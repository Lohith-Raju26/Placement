(() => {
  "use strict";

  const OWNER_EMAIL = "YOUR_BUSINESS_EMAIL";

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

  let selectedPlan = null;

  const dialog = $("paymentDialog");
  const form = $("paymentForm");
  const result = $("paymentResult");

  if (!dialog || !form || !result) return;

  // =====================================
  // OPEN CHECKOUT
  // =====================================

  function openCheckout(planId) {
    const plan = plans[planId];

    if (!plan) return;

    selectedPlan = {
      id: planId,
      ...plan
    };

    $("selectedPlanName").textContent = plan.name;

    $("selectedPlanAmount").textContent =
      `₹${plan.amount}`;

    form.reset();

    result.hidden = true;
    result.replaceChildren();

    if (!dialog.open) {
      dialog.showModal();
    }
  }

  // =====================================
  // PLAN SELECTION
  // =====================================

  window.addEventListener("click", event => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const button = target.closest("[data-pay-plan]");

    if (!button) return;

    const planId = button.dataset.payPlan;

    if (!plans[planId]) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    openCheckout(planId);

  }, true);

  // =====================================
  // CLOSE CHECKOUT
  // =====================================

  $("closePayment")?.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;

    const rect = dialog.getBoundingClientRect();

    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;

    if (outside) dialog.close();
  });

  dialog.addEventListener("close", () => {
    selectedPlan = null;
  });

  // =====================================
  // PAYMENT CONFIRMATION
  // =====================================

  form.addEventListener("submit", event => {
    event.preventDefault();

    if (!selectedPlan) return;

    const customerName =
      $("customerName").value.trim();

    const reference =
      $("transactionReference").value.trim();

    result.hidden = false;
    result.replaceChildren();

    if (!customerName || !reference) {
      result.textContent =
        "Please enter your name and transaction reference.";
      return;
    }

    if (!/^[a-zA-Z0-9-]{6,40}$/.test(reference)) {
      result.textContent =
        "Please check your transaction reference.";
      return;
    }

    const heading = document.createElement("strong");
    heading.textContent = "Payment request prepared";

    const details = document.createElement("p");
    details.textContent =
      `${selectedPlan.name} — ₹${selectedPlan.amount}`;

    const referenceText = document.createElement("p");
    referenceText.textContent =
      `Reference: ${reference}`;

    result.append(heading, details, referenceText);

    if (OWNER_EMAIL === "YOUR_BUSINESS_EMAIL") {
      const notice = document.createElement("p");

      notice.textContent =
        "Payment confirmation is not configured yet. " +
        "Please do not make a payment at this time.";

      result.appendChild(notice);
      return;
    }

    const subject =
      `Placement Studio Payment - ${selectedPlan.name}`;

    const message = [
      "Placement Studio Payment Confirmation",
      "",
      `Customer: ${customerName}`,
      `Plan: ${selectedPlan.name}`,
      `Amount: INR ${selectedPlan.amount}`,
      `Transaction reference: ${reference}`,
      "",
      "Please verify my payment."
    ].join("\n");

    const emailLink = document.createElement("a");

    emailLink.className = "btn payment-submit";

    emailLink.textContent = "Send Confirmation Request";

    emailLink.href =
      `mailto:${OWNER_EMAIL}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(message)}`;

    const note = document.createElement("p");

    note.textContent =
      "Send this request using your email app. " +
      "Payment will be verified manually.";

    result.append(emailLink, note);
  });

})();
