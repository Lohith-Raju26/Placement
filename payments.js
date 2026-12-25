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

  const $ = (id) => document.getElementById(id);

  let selectedPlan = null;

  const dialog = $("paymentDialog");
  const form = $("paymentForm");
  const result = $("paymentResult");

  if (!dialog || !form) return;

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
    result.textContent = "";

    if (!dialog.open) {
      dialog.showModal();
    }
  }

  function closeCheckout() {
    if (dialog.open) {
      dialog.close();
    }
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-pay-plan]");

    if (!button) return;

    event.preventDefault();

    openCheckout(button.dataset.payPlan);
  });

  $("closePayment").addEventListener(
    "click",
    closeCheckout
  );

  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;

    const rect = dialog.getBoundingClientRect();

    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;

    if (outside) {
      closeCheckout();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!selectedPlan) return;

    const customerName =
      $("customerName").value.trim();

    const reference =
      $("transactionReference").value.trim();

    if (!customerName || !reference) {
      result.hidden = false;
      result.textContent =
        "Please enter your name and transaction reference.";
      return;
    }

    if (!/^[a-zA-Z0-9-]{6,40}$/.test(reference)) {
      result.hidden = false;
      result.textContent =
        "Please check your transaction reference.";
      return;
    }

    const subject =
      `Placement Studio Payment Confirmation - ${selectedPlan.name}`;

    const message = [
      "Placement Studio Payment Confirmation",
      "",
      `Customer: ${customerName}`,
      `Plan: ${selectedPlan.name}`,
      `Amount: INR ${selectedPlan.amount}`,
      `Transaction reference: ${reference}`,
      "",
      "Please verify this payment and confirm my purchase."
    ].join("\n");

    result.hidden = false;
    result.replaceChildren();

    const heading = document.createElement("strong");

    heading.textContent = "Payment request prepared";

    const details = document.createElement("p");

    details.textContent =
      `Plan: ${selectedPlan.name} | Amount: ₹${selectedPlan.amount}`;

    const referenceText = document.createElement("p");

    referenceText.textContent =
      `Reference: ${reference}`;

    result.append(heading, details, referenceText);

    if (
      !OWNER_EMAIL ||
      OWNER_EMAIL === "YOUR_BUSINESS_EMAIL"
    ) {
      const notice = document.createElement("p");

      notice.textContent =
        "Checkout is not yet accepting confirmation requests. " +
        "The creator must configure the payment contact email.";

      result.append(notice);
      return;
    }

    const emailLink = document.createElement("a");

    emailLink.className = "btn payment-submit";

    emailLink.textContent = "Send Confirmation Request";

    emailLink.href =
      `mailto:${OWNER_EMAIL}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(message)}`;

    const note = document.createElement("p");

    note.textContent =
      "Open your email app and send the request. " +
      "Your payment must be verified manually.";

    result.append(emailLink, note);
  });

})();
