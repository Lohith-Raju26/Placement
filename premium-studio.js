(() => {
  "use strict";

  if (document.getElementById("ps-premium-launcher")) return;

  const style = document.createElement("style");
  style.textContent = `
    #ps-premium-launcher {
      margin: 24px 0;
      padding: 24px;
      border: 1px solid #7665ff66;
      border-radius: 20px;
      background: linear-gradient(135deg,#17182e,#30235c);
      color: white;
      font-family: inherit;
    }

    #ps-premium-dialog {
      width: min(850px, 94vw);
      max-height: 88vh;
      padding: 24px;
      border: 1px solid #555578;
      border-radius: 20px;
      background: #17182a;
      color: #f5f5ff;
      box-sizing: border-box;
      font-family: inherit;
      overflow-y: auto;
    }

    #ps-premium-dialog::backdrop {
      background: rgba(0,0,0,.7);
    }

    .psp-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit,minmax(190px,1fr));
      gap: 14px;
      margin: 18px 0;
    }

    .psp-card {
      border: 1px solid #77779966;
      border-radius: 16px;
      padding: 18px;
      background: #ffffff08;
    }

    .psp-btn {
      border: 0;
      border-radius: 10px;
      padding: 11px 18px;
      background: #7665ff;
      color: white;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      margin: 5px 4px 5px 0;
    }

    .psp-secondary {
      background: #ffffff16;
      border: 1px solid #8888aa66;
    }

    .psp-price {
      font-size: 28px;
      font-weight: 800;
      color: #b6aaff;
    }

    #ps-premium-dialog label {
      display: block;
      margin: 14px 0 6px;
      font-weight: 600;
    }

    #ps-premium-dialog input,
    #ps-premium-dialog select,
    #ps-premium-dialog textarea {
      display: block;
      width: 100%;
      box-sizing: border-box;
      padding: 12px;
      border: 1px solid #77779988;
      border-radius: 10px;
      background: #22243b;
      color: #fff;
      font: inherit;
    }

    #ps-premium-dialog textarea {
      min-height: 90px;
      resize: vertical;
    }

    .psp-output {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      padding: 18px;
      margin-top: 16px;
      border: 1px solid #77779966;
      border-radius: 12px;
      line-height: 1.65;
    }

    .psp-muted {
      opacity: .75;
      font-size: 14px;
    }

    .psp-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
  `;
  document.head.appendChild(style);

  const launcher = document.createElement("section");
  launcher.id = "ps-premium-launcher";

  launcher.innerHTML = `
    <p style="color:#c4b5ff;font-weight:700">
      PLACEMENT STUDIO · PREMIUM
    </p>
    <h2 style="color:white">Explore Premium Toolkit</h2>
    <p style="color:#e2dfff">
      Resume Pro, Career Studio and Complete Kit.
      Preview all three plans.
    </p>
    <button class="psp-btn" id="psp-open">
      Open Premium Dashboard →
    </button>
  `;

  const home =
    document.getElementById("home") ||
    document.querySelector("main") ||
    document.body;

  home.prepend(launcher);

  const dialog = document.createElement("dialog");
  dialog.id = "ps-premium-dialog";
  document.body.appendChild(dialog);

  const plans = [
    {
      id: "resume",
      name: "Resume Pro",
      price: 29,
      features: [
        "Professional summary builder",
        "Project bullet builder",
        "Resume improvement checklist"
      ]
    },
    {
      id: "career",
      name: "Career Studio",
      price: 49,
      features: [
        "Personal career roadmap",
        "Application preparation",
        "Interview preparation schedule"
      ]
    },
    {
      id: "complete",
      name: "Complete Kit",
      price: 99,
      features: [
        "Resume Pro tools",
        "Career Studio tools",
        "Complete placement action plan"
      ]
    }
  ];

  const $ = id => document.getElementById(id);

  function showDashboard() {
    dialog.innerHTML = `
      <div class="psp-header">
        <h2>Premium Dashboard</h2>
        <button class="psp-btn psp-secondary" id="psp-close">
          Close
        </button>
      </div>

      <p class="psp-muted">
        Preview mode · Payment not enabled
      </p>

      <div class="psp-grid">
        ${plans.map(plan => `
          <div class="psp-card">
            <h3>${plan.name}</h3>
            <div class="psp-price">₹${plan.price}</div>
            <ul>
              ${plan.features.map(f => `<li>${f}</li>`).join("")}
            </ul>
            <button class="psp-btn" data-plan="${plan.id}">
              Open Preview
            </button>
          </div>
        `).join("")}
      </div>
    `;

    $("psp-close").onclick = () => dialog.close();

    dialog.querySelectorAll("[data-plan]").forEach(button => {
      button.onclick = () => showPlan(button.dataset.plan);
    });
  }

  function showPlan(id) {
    const plan = plans.find(p => p.id === id);
    if (!plan) return;

    const resume = id === "resume" || id === "complete";
    const career = id === "career" || id === "complete";

    dialog.innerHTML = `
      <div class="psp-header">
        <h2>${plan.name}</h2>
        <button class="psp-btn psp-secondary" id="psp-back">
          ← Plans
        </button>
      </div>

      <p class="psp-muted">Preview mode · ₹${plan.price} plan</p>

      <label for="psp-role">Target role</label>
      <input id="psp-role" placeholder="Software Developer">

      <label for="psp-level">Experience level</label>
      <select id="psp-level">
        <option>Fresher</option>
        <option>Intern</option>
        <option>Experienced</option>
      </select>

      ${resume ? `
        <label for="psp-skills">Actual skills</label>
        <input id="psp-skills" placeholder="Python, SQL, HTML">

        <label for="psp-project">Project or experience</label>
        <textarea id="psp-project"
          placeholder="Describe what you built and your contribution."></textarea>

        <label for="psp-achievement">Achievement (optional)</label>
        <input id="psp-achievement"
          placeholder="A measurable result, if available">
      ` : ""}

      ${career ? `
        <label for="psp-domain">Career domain</label>
        <select id="psp-domain">
          <option value="software">Software Development</option>
          <option value="web">Web Development</option>
          <option value="ai">AI &amp; ML</option>
          <option value="data">Data Analytics</option>
        </select>

        <label for="psp-days">Preparation days</label>
        <input id="psp-days" type="number"
          min="7" max="180" value="30">

        <label for="psp-hours">Hours per day</label>
        <input id="psp-hours" type="number"
          min="1" max="8" value="2">
      ` : ""}

      <button class="psp-btn" id="psp-generate">
        Generate Toolkit
      </button>

      <button class="psp-btn psp-secondary" id="psp-copy">
        Copy Result
      </button>

      <div class="psp-output" id="psp-output"
        hidden></div>

      <p class="psp-muted" id="psp-status"></p>
    `;

    $("psp-back").onclick = showDashboard;

    $("psp-generate").onclick = () => {
      const role = $("psp-role").value.trim();
      const level = $("psp-level").value;
      const status = $("psp-status");
      const output = $("psp-output");

      if (!role) {
        status.textContent = "Enter your target role.";
        return;
      }

      const sections = [];

      if (resume) {
        const skills = $("psp-skills").value.trim();
        const project = $("psp-project").value.trim();
        const achievement = $("psp-achievement").value.trim();

        if (!skills || !project) {
          status.textContent = "Enter your skills and project details.";
          return;
        }

        sections.push(
          "PROFESSIONAL SUMMARY\n\n" +
          `${level} targeting a ${role} position, with skills ` +
          `in ${skills}. Relevant experience includes ${project}.`
        );

        sections.push(
          "PROJECT / EXPERIENCE BULLETS\n\n" +
          `• ${project}\n` +
          `• Relevant skills: ${skills}.\n` +
          (achievement ? `• Achievement: ${achievement}\n` : "") +
          "\nImprove each bullet using: action + contribution + result."
        );

        sections.push(
          "RESUME CHECKLIST\n\n" +
          "□ Add contact details\n" +
          "□ Include relevant education\n" +
          "□ Highlight skills required for the role\n" +
          "□ Add project links where available\n" +
          "□ Check spelling and formatting\n" +
          "□ Use only truthful achievements"
        );
      }

      if (career) {
        const days = Number($("psp-days").value);
        const hours = Number($("psp-hours").value);
        const domain = $("psp-domain").value;

        if (
          !Number.isInteger(days) || days < 7 || days > 180 ||
          !Number.isFinite(hours) || hours < 1 || hours > 8
        ) {
          status.textContent = "Use 7–180 days and 1–8 hours per day.";
          return;
        }

        const topics = {
          software: [
            "Programming fundamentals and OOP",
            "Arrays, strings and problem solving",
            "SQL and database concepts",
            "Build and document a software project",
            "Technical and HR interview practice"
          ],
          web: [
            "HTML and CSS fundamentals",
            "JavaScript and DOM manipulation",
            "Responsive design and Git",
            "Build and publish a web project",
            "Portfolio and interview practice"
          ],
          ai: [
            "Python and data handling",
            "Statistics and visualization",
            "Machine learning fundamentals",
            "Build and evaluate an ML project",
            "Explain your model and results"
          ],
          data: [
            "Spreadsheet fundamentals",
            "SQL and data cleaning",
            "Visualization and reporting",
            "Build an analysis dashboard",
            "Explain insights and interview practice"
          ]
        };

        const list = topics[domain];

        sections.push(
          `CAREER PLAN — ${role}\n\n` +
          `Level: ${level}\n` +
          `Duration: ${days} days\n` +
          `Daily time: ${hours} hours\n` +
          `Total planned time: ${days * hours} hours\n\n` +
          list.map((topic, i) => {
            const start = Math.floor(i * days / list.length) + 1;
            const end = Math.floor((i + 1) * days / list.length);
            return `PHASE ${i + 1} · Days ${start}–${end}\n` +
              `${topic}\n` +
              "□ Learn the concept\n" +
              "□ Complete practical exercises\n" +
              "□ Review and record progress";
          }).join("\n\n")
        );

        sections.push(
          "APPLICATION STRATEGY\n\n" +
          "□ Identify relevant job descriptions\n" +
          "□ Tailor your resume to each role\n" +
          "□ Track applications and deadlines\n" +
          "□ Prepare a project explanation\n" +
          "□ Practice common HR questions\n" +
          "□ Review progress every week"
        );
      }

      if (id === "complete") {
        sections.push(
          "COMPLETE KIT — FINAL READINESS CHECK\n\n" +
          "□ Resume reviewed\n" +
          "□ Portfolio project ready\n" +
          "□ Technical preparation completed\n" +
          "□ HR answers practiced\n" +
          "□ Applications tracked\n" +
          "□ Mock interview completed"
        );
      }

      output.hidden = false;
      output.textContent = sections.join("\n\n──────────────\n\n");
      status.textContent = "Toolkit generated successfully.";
    };

    $("psp-copy").onclick = async () => {
      const output = $("psp-output");

      if (output.hidden) {
        $("psp-status").textContent = "Generate the toolkit first.";
        return;
      }

      try {
        await navigator.clipboard.writeText(output.textContent);
        $("psp-status").textContent = "Copied.";
      } catch {
        $("psp-status").textContent =
          "Select the generated text and copy manually.";
      }
    };
  }

  $("psp-open").onclick = () => {
    showDashboard();
    dialog.showModal();
  };

})();
