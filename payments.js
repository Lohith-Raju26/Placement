(() => {
  "use strict";

  const plans = {
    resume_pro: { name: "Resume Pro", amount: 29 },
    career_studio: { name: "Career Studio", amount: 49 },
    complete_kit: { name: "Complete Kit", amount: 99 }
  };

  const $ = id => document.getElementById(id);

  const dialog = $("paymentDialog");
  const form = $("paymentForm");
  const result = $("paymentResult");

  if (!dialog || !form || !result) return;

  let selectedPlan = null;

  function openCheckout(planId) {
    const plan = plans[planId];
    if (!plan) return;

    selectedPlan = plan;

    $("selectedPlanName").textContent = plan.name;
    $("selectedPlanAmount").textContent = `₹${plan.amount}`;

    form.reset();
    form.hidden = false;

    const qrSection = dialog.querySelector(".qr-section");

    if (qrSection) {
      qrSection.hidden = false;
    }

    result.hidden = true;
    result.replaceChildren();

    const submit = form.querySelector('[type="submit"]');

    if (submit) {
      submit.textContent = "I Have Paid";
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

    if (!selectedPlan) return;

    result.hidden = false;

    result.textContent =
      `Payment for ${selectedPlan.name} — ` +
      `₹${selectedPlan.amount} requires manual verification. ` +
      `Premium access has not been activated yet.`;
  });
})();
