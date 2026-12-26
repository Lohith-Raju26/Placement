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
  let submitting = false;

  function showMessage(message) {
    result.hidden = false;
    result.replaceChildren();

    const paragraph = document.createElement("p");
    paragraph.textContent = message;
    result.appendChild(paragraph);
  }

  function openCheckout(planId) {
    const plan = plans[planId];
    if (!plan) return;

    selectedPlan = { id: planId, ...plan };

    $("selectedPlanName").textContent = plan.name;
    $("selectedPlanAmount").textContent = `₹${plan.amount}`;

    form.reset();
    form.hidden = false;
    result.hidden = true;
    result.replaceChildren();

    const qrSection = dialog.querySelector(".qr-section");
    if (qrSection) qrSection.hidden = false;

    const submit = form.querySelector('[type="submit"]');

    if (submit) {
      submit.textContent = "Submit Payment Request";
      submit.disabled = false;
    }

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

  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!selectedPlan || submitting) return;

    const name = $("customerName").value.trim();
    const reference = $("transactionReference").value.trim();

    if (!name || !reference) {
      showMessage("Please enter your name and transaction reference.");
      return;
    }

    const client = window.supabaseClient;

    if (!client) {
      showMessage("Payment submission is not connected yet. Please try again later.");
      return;
    }

    const submit = form.querySelector('[type="submit"]');

    submitting = true;

    if (submit) {
      submit.disabled = true;
      submit.textContent = "Submitting...";
    }

    try {
      const { data: auth, error: authError } =
        await client.auth.getUser();

      if (authError || !auth.user) {
        showMessage("Please log in with Google before submitting.");
        return;
      }

      const { error } = await client
        .from("payment_requests")
        .insert({
          user_id: auth.user.id,
          customer_name: name,
          plan_id: selectedPlan.id,
          plan_name: selectedPlan.name,
          amount: selectedPlan.amount,
          transaction_reference: reference
        });

      if (error) throw error;

      form.hidden = true;

      showMessage(
        "Payment request submitted successfully! " +
        "Your payment is pending verification. " +
        "Premium access will be activated after approval."
      );

    } catch (error) {
      console.error("Payment request failed:", error);

      showMessage(
        "Your request could not be submitted. " +
        "Please try again. Do not make another payment."
      );

    } finally {
      submitting = false;

      if (submit) {
        submit.disabled = false;
        submit.textContent = "Submit Payment Request";
      }
    }
  });
})();
