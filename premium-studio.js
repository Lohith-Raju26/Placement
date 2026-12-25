(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const home = $("home");
  const main = document.querySelector("main");
  const nav = $("navigation");

  if (!home || !main || !nav) return;

  const style = document.createElement("style");

  style.textContent = `
    .premium-grid {
      display:grid;
      grid-template-columns:repeat(auto-fit,minmax(230px,1fr));
      gap:18px;
      margin:20px 0;
    }

    .premium-card {
      padding:22px;
      border:1px solid rgba(128,128,128,.3);
      border-radius:18px;
    }

    .premium-price {
      font-size:30px;
      font-weight:800;
      margin:12px 0;
    }

    .premium-panel {
      padding:22px;
      margin:18px 0;
    }

    .premium-panel label {
      display:block;
      margin:14px 0 7px;
      font-weight:600;
    }

    .premium-panel input,
    .premium-panel textarea,
    .premium-panel select {
      width:100%;
      box-sizing:border-box;
      margin-bottom:10px;
    }

    .premium-panel textarea {
      min-height:95px;
      resize:vertical;
    }

    .premium-result {
      margin-top:18px;
      padding:20px;
      border:1px solid rgba(128,128,128,.35);
      border-radius:14px;
      white-space:pre-wrap;
      overflow-wrap:anywhere;
      line-height:1.7;
    }

    .premium-result[hidden] {
      display:none !important;
    }

    .premium-actions {
      display:flex;
      flex-wrap:wrap;
      gap:10px;
      margin-top:12px;
    }

    .premium-tag {
      display:inline-block;
      padding:5px 12px;
      border-radius:20px;
      background:rgba(118,101,255,.16);
      font-size:12px;
      font-weight:700;
    }
  `;

  document.head.appendChild(style);

  const plans = [
    {
      id:"resume-pro",
      name:"Resume Pro",
      price:29,
      icon:"✦",
      features:[
        "Professional summary builder",
        "Resume bullet builder",
        "Role-based resume guidance"
      ]
    },
    {
      id:"career-studio",
      name:"Career Studio",
      price:49,
      icon:"◇",
      features:[
        "Personal career roadmap",
        "Application strategy",
        "Interview preparation planner"
      ]
    },
    {
      id:"complete-kit",
      name:"Complete Kit",
      price:99,
      icon:"♛",
      features:[
        "Resume Pro tools",
        "Career Studio tools",
        "Complete placement action plan"
      ]
    }
  ];

  function createPage(id, title, description, content) {
    if ($(id)) return;

    const page = document.createElement("section");

    page.id = id;
    page.className = "page";
    page.hidden = true;

    page.innerHTML = `
      <div class="page-heading">
        <span class="eyebrow">PREMIUM PREVIEW</span>
        <h2>${title}</h2>
        <p>${description}</p>
      </div>
      ${content}
    `;

    main.appendChild(page);
  }

  function openPage(id) {
    if (typeof window.showPage === "function") {
      window.showPage(id);
    }
  }

  // PREMIUM PLAN CARDS

  const heading = document.createElement("div");
  heading.className = "section-heading";

  heading.innerHTML = `
    <span class="eyebrow">PREMIUM TOOLKIT</span>
    <h2>Explore Premium Plans</h2>
    <p>Preview the tools before payment integration.</p>
  `;

  const grid = document.createElement("div");
  grid.className = "premium-grid";

  plans.forEach(plan => {
    const card = document.createElement("div");
    card.className = "card premium-card";

    card.innerHTML = `
      <div class="tool-icon">${plan.icon}</div>
      <span class="premium-tag">PREVIEW</span>
      <h3>${plan.name}</h3>
      <div class="premium-price">₹${plan.price}</div>
      <ul>
        ${plan.features.map(f => `<li>${f}</li>`).join("")}
      </ul>
      <button class="primary">Open Preview →</button>
    `;

    card.querySelector("button").onclick = () => openPage(plan.id);
    grid.appendChild(card);

    const button = document.createElement("button");
    button.className = "nav";
    button.textContent = `${plan.icon} ${plan.name}`;
    button.onclick = () => openPage(plan.id);

    nav.insertBefore(
      button,
      nav.querySelector('[onclick*="plans"]') || null
    );
  });

  home.append(heading, grid);

  // RESUME PRO

  createPage(
    "resume-pro",
    "Resume Pro",
    "Build professional resume content using your actual experience.",
    `
      <div class="card premium-panel">
        <label for="rpRole">Target job role</label>
        <input id="rpRole" placeholder="Software Developer">

        <label for="rpLevel">Experience level</label>
        <select id="rpLevel">
          <option>Fresher</option>
          <option>Intern</option>
          <option>Experienced</option>
        </select>

        <label for="rpSkills">Your skills</label>
        <input id="rpSkills" placeholder="Python, SQL, HTML">

        <label for="rpProject">Project or experience</label>
        <textarea id="rpProject"
          placeholder="Describe what you actually built or worked on.">
        </textarea>

        <label for="rpResult">Result or achievement</label>
        <input id="rpResult"
          placeholder="What did you achieve?">

        <div class="premium-actions">
          <button class="primary" id="rpGenerate">
            Generate Resume Content
          </button>
          <button class="secondary" id="rpCopy">Copy</button>
        </div>

        <div id="rpOutput" class="premium-result" hidden></div>
        <p id="rpStatus"></p>
      </div>
    `
  );

  $("rpGenerate").onclick = () => {
    const role = $("rpRole").value.trim();
    const level = $("rpLevel").value;
    const skills = $("rpSkills").value.trim();
    const project = $("rpProject").value.trim();
    const result = $("rpResult").value.trim();

    const output = $("rpOutput");
    output.hidden = false;

    if (!role || !skills || !project) {
      output.textContent =
        "Enter your role, skills and project details first.";
      return;
    }

    const opening = level === "Fresher"
      ? `Motivated fresher seeking a ${role} opportunity.`
      : level === "Intern"
        ? `Internship candidate interested in ${role} opportunities.`
        : `Professional seeking a ${role} position.`;

    output.textContent =
      `PROFESSIONAL SUMMARY\n\n` +
      `${opening} Skilled in ${skills}. ` +
      `Relevant project or experience: ${project}\n\n` +
      `PROJECT / EXPERIENCE DRAFT\n\n` +
      `• ${project}\n` +
      `• Applied ${skills} where relevant to the work.\n` +
      (result ? `• Achievement: ${result}\n` : "") +
      `\nRESUME CHECKLIST\n\n` +
      `• Add a clear contact section.\n` +
      `• Include relevant education and projects.\n` +
      `• Use action verbs that describe your contribution.\n` +
      `• Add measurable results only if accurate.\n` +
      `• Review the draft before submitting.`;

    $("rpStatus").textContent = "Content generated.";
  };

  async function copyOutput(outputId, statusId) {
    const output = $(outputId);
    const status = $(statusId);

    if (output.hidden || !output.textContent.trim()) {
      status.textContent = "Generate content first.";
      return;
    }

    try {
      await navigator.clipboard.writeText(output.textContent);
      status.textContent = "Copied.";
    } catch {
      status.textContent = "Select and copy the text manually.";
    }
  }

  $("rpCopy").onclick = () => copyOutput("rpOutput", "rpStatus");

  // CAREER STUDIO

  createPage(
    "career-studio",
    "Career Studio",
    "Generate a practical career preparation plan.",
    `
      <div class="card premium-panel">
        <label for="csRole">Career path</label>
        <select id="csRole">
          <option value="software">Software Developer</option>
          <option value="data">Data Science / AI</option>
          <option value="web">Web Developer</option>
          <option value="analyst">Data Analyst</option>
        </select>

        <label for="csDays">Preparation duration</label>
        <select id="csDays">
          <option value="7">7 days</option>
          <option value="14">14 days</option>
          <option value="30">30 days</option>
          <option value="60">60 days</option>
        </select>

        <label for="csHours">Hours available per day</label>
        <select id="csHours">
          <option value="1">1 hour</option>
          <option value="2">2 hours</option>
          <option value="3">3 hours</option>
          <option value="4">4 hours</option>
        </select>

        <label for="csLevel">Current level</label>
        <select id="csLevel">
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>

        <div class="premium-actions">
          <button class="primary" id="csGenerate">
            Generate Career Plan
          </button>
          <button class="secondary" id="csCopy">Copy</button>
        </div>

        <div id="csOutput" class="premium-result" hidden></div>
        <p id="csStatus"></p>
      </div>
    `
  );

  const careerTopics = {
    software:[
      "Programming fundamentals",
      "Arrays, strings and problem solving",
      "OOP and SQL",
      "Build a software project",
      "Technical interview practice"
    ],
    data:[
      "Python and data handling",
      "Statistics and visualization",
      "Machine learning fundamentals",
      "Build a model project",
      "Explain model evaluation"
    ],
    web:[
      "HTML and CSS",
      "JavaScript fundamentals",
      "Responsive layouts",
      "Build a web project",
      "Portfolio and interview practice"
    ],
    analyst:[
      "Spreadsheets and data cleaning",
      "SQL queries",
      "Data visualization",
      "Build an analysis dashboard",
      "Explain business insights"
    ]
  };

  function makeCareerPlan(role, days, hours, level) {
    const topics = careerTopics[role];
    const total = days * hours;
    const perPhase = Math.floor(days / topics.length);

    const lines = [
      "CAREER PREPARATION PLAN",
      `Duration: ${days} days`,
      `Daily time: ${hours} hour(s)`,
      `Total available time: ${total} hours`,
      `Starting level: ${level}`,
      "",
      "PREPARATION PHASES"
    ];

    topics.forEach((topic, i) => {
      const start = i * perPhase + 1;
      const end = i === topics.length - 1
        ? days
        : (i + 1) * perPhase;

      lines.push(
        `\nPhase ${i + 1} — Days ${start}–${end}`,
        `Focus: ${topic}`,
        `Task: ${level === "Beginner"
          ? "Learn the basics and complete simple exercises."
          : level === "Intermediate"
            ? "Practice with applied exercises and a small project."
            : "Complete challenging tasks and explain your decisions."}`
      );
    });

    lines.push(
      "\nDAILY ROUTINE",
      "• 25% learning",
      "• 50% practical work",
      "• 25% revision and notes",
      "\nAPPLICATION CHECKLIST",
      "• Update your resume.",
      "• Prepare a project explanation.",
      "• Review relevant job descriptions.",
      "• Practice interview questions."
    );

    return lines.join("\n");
  }

  $("csGenerate").onclick = () => {
    $("csOutput").hidden = false;
    $("csOutput").textContent = makeCareerPlan(
      $("csRole").value,
      Number($("csDays").value),
      Number($("csHours").value),
      $("csLevel").value
    );
    $("csStatus").textContent = "Career plan generated.";
  };

  $("csCopy").onclick = () => copyOutput("csOutput", "csStatus");

  // COMPLETE KIT

  createPage(
    "complete-kit",
    "Complete Kit",
    "Preview the full placement preparation toolkit.",
    `
      <div class="premium-grid">
        <div class="card premium-card">
          <h3>Resume Pro</h3>
          <p>Professional resume content and project descriptions.</p>
          <button class="primary" id="ckResume">Open Resume Pro</button>
        </div>

        <div class="card premium-card">
          <h3>Career Studio</h3>
          <p>Career preparation phases and study planning.</p>
          <button class="primary" id="ckCareer">Open Career Studio</button>
        </div>
      </div>

      <div class="card premium-panel">
        <h3>Placement Action Plan</h3>

        <label for="ckRole">Target career</label>
        <select id="ckRole">
          <option value="software">Software Developer</option>
          <option value="data">Data Science / AI</option>
          <option value="web">Web Developer</option>
          <option value="analyst">Data Analyst</option>
        </select>

        <label for="ckDays">Days until placement preparation deadline</label>
        <input type="number" id="ckDays" min="7" max="180" value="30">

        <label for="ckHours">Daily preparation hours</label>
        <input type="number" id="ckHours" min="1" max="8" value="2">

        <button class="primary" id="ckGenerate">
          Generate Complete Plan
        </button>

        <div class="premium-result" id="ckOutput" hidden></div>
        <button class="secondary" id="ckCopy">Copy Plan</button>
        <p id="ckStatus"></p>
      </div>
    `
  );

  $("ckResume").onclick = () => openPage("resume-pro");
  $("ckCareer").onclick = () => openPage("career-studio");

  $("ckGenerate").onclick = () => {
    const days = Number($("ckDays").value);
    const hours = Number($("ckHours").value);

    const output = $("ckOutput");
    output.hidden = false;

    if (
      !Number.isInteger(days) || days < 7 || days > 180 ||
      !Number.isFinite(hours) || hours < 1 || hours > 8
    ) {
      output.textContent =
        "Enter 7–180 days and 1–8 hours per day.";
      return;
    }

    output.textContent =
      makeCareerPlan($("ckRole").value, days, hours, "Beginner") +
      "\n\nCOMPLETE KIT CHECKLIST\n\n" +
      "□ Prepare professional resume\n" +
      "□ Review resume against job descriptions\n" +
      "□ Complete a portfolio project\n" +
      "□ Practice HR answers\n" +
      "□ Practice technical questions\n" +
      "□ Track applications\n" +
      "□ Review progress weekly";

    $("ckStatus").textContent = "Complete plan generated.";
  };

  $("ckCopy").onclick = () => copyOutput("ckOutput", "ckStatus");

})();
