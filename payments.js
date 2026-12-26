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
  let submitting = false;

  function showResult(message) {
    const result = $("paymentResult");

    result.textContent = message;
    result.hidden = false;
  }

  function openCheckout(planId) {
    const plan = plans[planId];

    if (!plan || submitting) return;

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
    if (submitting) return;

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

    dialog.addEventListener("cancel", (event) => {
      if (submitting) {
        event.preventDefault();
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (submitting) return;

      const plan = plans[selectedPlanId];

      if (!plan) {
        showResult("Please select a plan first.");
        return;
      }

      const customerName = $("customerName").value.trim();

      const transactionReference =
        $("transactionReference").value.trim();

      if (!customerName || !transactionReference) {
        showResult("Please complete all required fields.");
        return;
      }

      const client = window.supabaseClient;

      if (!client) {
        showResult(
          "Account connection is unavailable. " +
          "Please sign in and try again. " +
          "Do not send another payment."
        );

        return;
      }

      const submitButton =
        form.querySelector('button[type="submit"]');

      const originalText = submitButton.textContent;

      submitting = true;
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";

      $("paymentResult").hidden = true;

      try {
        const {
          data: { user },
          error: authError
        } = await client.auth.getUser();

        if (authError || !user) {
          throw new Error(
            "Please sign in with Google before submitting."
          );
        }

        const { error } = await client
          .from("payment_requests")
          .insert({
            user_id: user.id,
            customer_name: customerName,
            plan_id: selectedPlanId,
            plan_name: plan.name,
            amount: plan.amount,
            transaction_reference: transactionReference
          });

        if (error) {
          throw new Error(
            "Payment request could not be saved. " +
            "Do not pay again. Contact the site owner."
          );
        }

        form.hidden = true;

        showResult(
          "Payment request submitted successfully. " +
          "Your payment is pending manual verification. " +
          "Premium access has not been activated yet."
        );

      } catch (error) {
        showResult(
          error.message || "Unable to submit payment request."
        );

      } finally {
        submitting = false;
        submitButton.disabled = false;
        submitButton.textContent = originalText;
      }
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
