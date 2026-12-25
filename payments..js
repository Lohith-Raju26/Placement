(() => {
  "use strict";

  const plans = [
    {
      name: "Resume Pro",
      price: 29,
      features: [
        "Premium resume templates",
        "Advanced customization",
        "Lifetime access to included features"
      ]
    },
    {
      name: "Career Studio",
      price: 49,
      features: [
        "Everything in Resume Pro",
        "Premium cover letter tools",
        "Lifetime access to included features"
      ]
    },
    {
      name: "Complete Kit",
      price: 99,
      features: [
        "Everything in Career Studio",
        "Premium placement toolkit",
        "Lifetime access to included features"
      ]
    }
  ];

  function initPayments() {
    const section = document.getElementById("plans");
    if (!section) return;

    let selectedPlan = null;

    const style = document.createElement("style");

    style.textContent = `
      #paymentPanel[hidden] {
        display: none !important;
      }

      .payment-card {
        margin-top: 24px;
        padding: 24px;
        border: 1px solid rgba(139, 92, 246, .4);
        border-radius: 20px;
        text-align: center;
      }

      .payment-qr {
        display: block;
        width: 100%;
        max-width: 320px;
        height: auto;
        margin: 20px auto;
        border-radius: 14px;
        background: white;
      }

      .payment-amount {
        font-size: 36px;
        font-weight: 800;
        color: #a78bfa;
        margin: 10px 0;
      }

      .payment-features {
        padding-left: 20px;
        line-height: 1.8;
      }

      .payment-status {
        margin-top: 14px;
        padding: 12px;
        border-radius: 10px;
        background: rgba(245, 158, 11, .12);
        color: #f59e0b;
      }

      .payment-steps {
        text-align: left;
        line-height: 1.8;
        margin: 20px 0;
      }

      .payment-card input {
        width: 100%;
        box-sizing: border-box;
        margin: 10px 0;
      }
    `;

    document.head.appendChild(style);

    section.innerHTML = `
      <div class="page-heading">
        <span class="eyebrow">PLACEMENT STUDIO PRO</span>
        <h2>Lifetime Plans</h2>
        <p>One-time payment. No monthly subscription.</p>
      </div>

      <div class="tool-grid" id="planCards"></div>

      <div id="paymentPanel" class="card payment-card" hidden>
        <span class="eyebrow">PHONEPE PAYMENT</span>

        <h2 id="selectedPlanName"></h2>

        <div class="payment-amount" id="selectedAmount"></div>

        <img
          class="payment-qr"
          src="./phonepe-qr.webp"
          alt="PhonePe payment QR"
        >

        <div class="payment-steps">
          <strong>How to pay</strong>
          <ol>
            <li>Scan the QR using your UPI app.</li>
            <li>Check the recipient name.</li>
            <li>Enter the exact amount shown above.</li>
            <li>Complete the payment.</li>
            <li>Keep your transaction reference.</li>
          </ol>
        </div>

        <form id="paymentReferenceForm">
          <label>
            UPI transaction reference
            <input
              id="paymentReference"
              type="text"
              placeholder="Enter transaction reference"
              maxlength="40"
              required
            >
          </label>

          <button class="primary" type="submit">
            Prepare Payment Reference
          </button>
        </form>

        <div id="paymentStatus"
             class="payment-status"
             role="status"
             hidden>
        </div>

        <textarea
          id="paymentMessage"
          rows="5"
          readonly
          hidden
          style="width:100%;margin-top:12px"
        ></textarea>

        <button
          id="copyPayment"
          class="secondary"
          hidden
          style="margin-top:12px"
        >
          Copy Payment Details
        </button>

        <button
          id="closePayment"
          class="secondary"
          style="margin-top:12px"
        >
          Close
        </button>
      </div>
    `;

    const cards = section.querySelector("#planCards");
    const panel = section.querySelector("#paymentPanel");
    const status = section.querySelector("#paymentStatus");
    const form = section.querySelector("#paymentReferenceForm");
    const message = section.querySelector("#paymentMessage");
    const copy = section.querySelector("#copyPayment");

    plans.forEach((plan, index) => {
      const card = document.createElement("div");

      card.className = "card";

      card.innerHTML = `
        <span class="mini-label">LIFETIME PLAN</span>
        <h3>${plan.name}</h3>
        <div class="price">₹${plan.price}</div>
        <ul class="payment-features">
          ${plan.features.map(f => `<li>${f}</li>`).join("")}
        </ul>
        <button class="primary" type="button">
          Select Plan →
        </button>
      `;

      card.querySelector("button").onclick = () => {
        selectedPlan = plans[index];

        section.querySelector("#selectedPlanName").textContent =
          selectedPlan.name;

        section.querySelector("#selectedAmount").textContent =
          "₹" + selectedPlan.price;

        form.reset();
        status.hidden = true;
        message.hidden = true;
        copy.hidden = true;
        panel.hidden = false;

        panel.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      };

      cards.appendChild(card);
    });

    form.onsubmit = event => {
      event.preventDefault();

      if (!selectedPlan) return;

      const reference = section
        .querySelector("#paymentReference")
        .value.trim();

      if (!reference) return;

      message.value =
        "Placement Studio Payment\n" +
        "Plan: " + selectedPlan.name + "\n" +
        "Amount: ₹" + selectedPlan.price + "\n" +
        "Transaction reference: " + reference;

      message.hidden = false;
      copy.hidden = false;

      status.hidden = false;
      status.textContent =
        "Reference prepared. Send these details to the " +
        "website owner for manual verification. " +
        "Payment has not been verified.";
    };

    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(message.value);
        copy.textContent = "Copied!";
      } catch {
        message.focus();
        message.select();
      }
    };

    section.querySelector("#closePayment").onclick = () => {
      panel.hidden = true;
      selectedPlan = null;
      copy.textContent = "Copy Payment Details";
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPayments);
  } else {
    initPayments();
  }
})();
