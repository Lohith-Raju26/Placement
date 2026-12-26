(() => {
  "use strict";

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

  let selectedPlanId = null;

  function showResult(message) {
    const result = $("paymentResult");

    if (!result) return;

    result.textContent = message;
    result.hidden = false;
  }

  function openCheckout(planId) {
    const plan = plans[planId];

    if (!plan) return;

    selectedPlanId = planId;

    $("selectedPlanName").textContent = plan.name;
    $("selectedPlanAmount").textContent = `₹${plan.amount}`;

    $("paymentForm").reset();
    $("paymentForm").hidden = false;
    $("paymentResult").hidden = true;
    $("paymentResult").textContent = "";

    const dialog = $("paymentDialog");

    if (!dialog.open) {
      dialog.showModal();
    }
  }

  function closeCheckout() {
    $("paymentDialog").close();
    selectedPlanId = null;
  }

  function initializePayments() {
    const dialog = $("paymentDialog");
    const form = $("paymentForm");

    if (!dialog || !form) return;

    document.querySelectorAll("[data-pay-plan]")
      .forEach((button) => {
        button.addEventListener("click", () => {
          openCheckout(button.dataset.payPlan);
        });
      });

    $("closePayment").addEventListener(
      "click",
      closeCheckout
    );

    dialog.addEventListener("close", () => {
      selectedPlanId = null;
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const plan = plans[selectedPlanId];

      if (!plan) {
        showResult("Please select a plan first.");
        return;
      }

      const customerName = $("customerName").value.trim();

      const reference =
        $("transactionReference").value.trim();

      if (!customerName || !reference) {
        showResult("Please complete all required fields.");
        return;
      }

      form.hidden = true;

      showResult(
        `Test checkout successful: ${plan.name} — ₹${plan.amount}. ` +
        "No payment was submitted or verified."
      );
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initializePayments
    );
  } else {
    initializePayments();
  }

})();
