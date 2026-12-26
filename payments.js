(() => {
  "use strict";

  const plans = {
    resume_pro: { name: "Resume Pro", amount: 29 },
    career_studio: { name: "Career Studio", amount: 49 },
    complete_kit: { name: "Complete Kit", amount: 99 }
  };

  const businessEmail = "payments.to.apps@gmail.com";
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
    result.hidden = true;
    result.replaceChildren();

    const qrSection = dialog.querySelector(".qr-section");
    if (qrSection) qrSection.hidden = false;

    const submit = form.querySelector('[type="submit"]');
    if (submit) submit.textContent = "Send Payment Request";

    if (!dialog.open) dialog.showModal();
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

    const name = $("customerName").value.trim();
    const reference = $("transactionReference").value.trim();

    if (!name || !reference) return;

    const subject = `Payment Request - ${selectedPlan.name}`;

    const body = [
      "Placement Studio Payment Request",
      "",
      `Customer name: ${name}`,
      `Selected plan: ${selectedPlan.name}`,
      `Amount: INR ${selectedPlan.amount}`,
      `UPI transaction reference: ${reference}`,
      "",
      "Please verify my payment and activate my plan."
    ].join("\n");

    const mailto =
      `mailto:${businessEmail}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    result.hidden = false;
    result.replaceChildren();

    const message = document.createElement("p");
    message.textContent =
      "Your request is ready. Send the email from your email app. " +
      "Your plan will be activated after payment verification.";

    const link = document.createElement("a");
    link.href = mailto;
    link.className = "btn";
    link.textContent = "Open Email App";

    const fallback = document.createElement("p");
    fallback.textContent =
      `If your email app does not open, email ${businessEmail} ` +
      `with your name, selected plan and transaction reference.`;

    result.append(message, link, fallback);
    window.location.href = mailto;
  });
})();
