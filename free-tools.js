(() => {
  "use strict";

  const tools = [
    {
      id: "ats",
      icon: "◎",
      name: "ATS Resume Checker",
      desc: "Compare your resume with a job description."
    },
    {
      id: "interview",
      icon: "◉",
      name: "Interview Practice",
      desc: "Practice role-based interview questions."
    },
    {
      id: "roadmap",
      icon: "◇",
      name: "Skills Roadmap",
      desc: "Build and track your placement preparation."
    }
  ];

  const home = document.getElementById("home");
  const main = document.querySelector("main");
  const nav = document.getElementById("navigation");

  if (!home || !main || !nav) return;

  const style = document.createElement("style");

  style.textContent = `
    .extra-tool-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit,minmax(220px,1fr));
      gap: 18px;
      margin: 20px 0;
    }

    .extra-tool-grid .card {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }

    .extra-tool-grid button {
      margin-top: auto;
    }

    .extra-panel {
      padding: 24px;
      margin-bottom: 20px;
    }

    .extra-panel label {
      display: block;
      margin: 14px 0 8px;
    }

    .extra-panel textarea,
    .extra-panel input,
    .extra-panel select {
      width: 100%;
      box-sizing: border-box;
      margin-bottom: 12px;
    }

    .extra-panel textarea {
      min-height: 130px;
      resize: vertical;
    }

    .extra-result {
      margin-top: 20px;
      padding: 18px;
      border: 1px solid rgba(128,128,128,.35);
      border-radius: 14px;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .extra-score {
      font-size: 38px;
      font-weight: 700;
      margin: 10px 0;
    }

    .extra-progress {
      height: 10px;
      border-radius: 20px;
      background: rgba(128,128,128,.2);
      overflow: hidden;
      margin: 12px 0;
    }

    .extra-progress > div {
      height: 100%;
      background: #7665ff;
      transition: width .2s;
    }

    .extra-question {
      padding: 16px;
      margin: 12px 0;
      border: 1px solid rgba(128,128,128,.3);
      border-radius: 12px;
    }

    .extra-check {
      display: flex !important;
      align-items: center;
      gap: 12px;
      cursor: pointer;
    }

    .extra-check input {
      width: auto !important;
      margin: 0 !important;
    }

    .extra-muted {
      opacity: .75;
      font-size: 14px;
    }
  `;

  document.head.appendChild(style);

  // HOME TOOL CARDS

  const heading = document.createElement("div");
  heading.className = "section-heading";
  heading.innerHTML = `
    <span class="eyebrow">PLACEMENT PREPARATION</span>
    <h2>More free tools</h2>
  `;

  const grid = document.createElement("div");
  grid.className = "extra-tool-grid";

  tools.forEach(tool => {
    const card = document.createElement("div");
    card.className = "card tool-card";

    card.innerHTML = `
      <div class="tool-icon">${tool.icon}</div>
      <span class="mini-label">FREE</span>
      <h3>${tool.name}</h3>
      <p>${tool.desc}</p>
      <button class="primary"
        onclick="showPage('${tool.id}')">
        Open Tool →
      </button>
    `;

    grid.appendChild(card);
  });

  home.append(heading, grid);

  // SIDEBAR NAVIGATION

  const plansNav = nav.querySelector(
    '[onclick*="plans"]'
  );

  tools.forEach(tool => {
    const button = document.createElement("button");

    button.className = "nav";
    button.textContent = `${tool.icon} ${tool.name}`;

    button.setAttribute(
      "onclick",
      `showPage('${tool.id}')`
    );

    nav.insertBefore(button, plansNav || null);
  });

  // CREATE PAGES

  function createPage(id, name, description, content) {
    const page = document.createElement("section");

    page.id = id;
    page.className = "page";
    page.hidden = true;

    page.innerHTML = `
      <div class="page-heading">
        <span class="eyebrow">FREE TOOL</span>
        <h2>${name}</h2>
        <p>${description}</p>
      </div>
      ${content}
    `;

    const footer = main.querySelector("footer");
    main.insertBefore(page, footer || null);

    return page;
  }

  // TOOL 1: ATS RESUME CHECKER

  createPage(
    "ats",
    "ATS Resume Checker",
    "Compare your resume keywords with a job description.",
    `
      <div class="card extra-panel">
        <label for="atsResume">Resume text</label>
        <textarea id="atsResume"
          placeholder="Paste your resume content here..."></textarea>

        <label for="atsJob">Job description</label>
        <textarea id="atsJob"
          placeholder="Paste the job description here..."></textarea>

        <div class="actions">
          <button class="primary" id="atsRun">
            Check Resume
          </button>

          <button class="secondary" id="atsClear">
            Clear
          </button>
        </div>

        <div id="atsResult" class="extra-result" hidden></div>
      </div>
    `
  );

  const $ = id => document.getElementById(id);

  const stopWords = new Set(
    `the and for with from that this your you are
    will have has our their they who can all
    job role work about into also must should
    ability skills skill experience required
    requirements responsibilities candidate
    candidates company years year strong
    good knowledge understanding using
    such will be of to in on a an is as
    at or by it we us do not but more`
      .split(/\s+/)
  );

  function tokenize(text) {
    return (
      text.toLowerCase().match(
        /[a-z0-9]+(?:\+\+|#)?/g
      ) || []
    ).filter(word =>
      word.length >= 3 && !stopWords.has(word)
    );
  }

  $("atsRun").onclick = () => {
    const resume = $("atsResume").value.trim();
    const job = $("atsJob").value.trim();
    const result = $("atsResult");

    result.hidden = false;

    if (!resume || !job) {
      result.textContent =
        "Please enter both your resume and job description.";
      return;
    }

    const resumeWords = new Set(tokenize(resume));
    const jobWords = tokenize(job);
    const frequency = {};

    jobWords.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });

    const keywords = Object.keys(frequency)
      .sort((a, b) => frequency[b] - frequency[a])
      .slice(0, 40);

    if (!keywords.length) {
      result.textContent =
        "Add a more detailed job description.";
      return;
    }

    const matched = keywords.filter(
      word => resumeWords.has(word)
    );

    const missing = keywords.filter(
      word => !resumeWords.has(word)
    );

    const score = Math.round(
      matched.length / keywords.length * 100
    );

    const advice = [];

    if (!resume.includes("@")) {
      advice.push("Check that your contact email is included.");
    }

    if (!/education|degree|university|college/i.test(resume)) {
      advice.push("Consider adding an education section.");
    }

    if (!/project|experience|internship/i.test(resume)) {
      advice.push("Consider adding relevant projects or experience.");
    }

    advice.push(
      "Include missing keywords only if they accurately describe your skills."
    );

    result.innerHTML = `
      <div class="extra-muted">Keyword match</div>
      <div class="extra-score">${score}%</div>
      <div class="extra-progress">
        <div style="width:${score}%"></div>
      </div>
      <h3>Matched keywords</h3>
      <p id="atsMatched"></p>
      <h3>Missing keywords</h3>
      <p id="atsMissing"></p>
      <h3>Suggestions</h3>
      <p id="atsAdvice"></p>
      <p class="extra-muted">
        This is a keyword comparison, not a guaranteed
        employer ATS score.
      </p>
    `;

    $("atsMatched").textContent =
      matched.join(", ") || "None";

    $("atsMissing").textContent =
      missing.join(", ") || "None";

    $("atsAdvice").textContent = advice.join("\n");
  };

  $("atsClear").onclick = () => {
    $("atsResume").value = "";
    $("atsJob").value = "";
    $("atsResult").hidden = true;
  };

  // TOOL 2: INTERVIEW PRACTICE

  const questions = {
    software: [
      "What is the difference between an array and a linked list?",
      "Explain object-oriented programming with an example.",
      "What is the time complexity of binary search?",
      "How do you debug a program that produces incorrect output?",
      "Explain the difference between a process and a thread."
    ],
    data: [
      "What is the difference between structured and unstructured data?",
      "Explain supervised and unsupervised learning.",
      "What is overfitting?",
      "How would you handle missing values in a dataset?",
      "Explain precision and recall."
    ],
    web: [
      "What is the difference between HTML, CSS and JavaScript?",
      "What is responsive web design?",
      "Explain the CSS box model.",
      "What is the difference between let and const?",
      "How would you improve a website's loading speed?"
    ],
    general: [
      "Tell me about yourself.",
      "Why do you want this role?",
      "Describe a challenge you overcame.",
      "What is your strongest relevant skill?",
      "Describe a project you are proud of.",
      "How do you manage deadlines?",
      "Why should we select you?",
      "Where do you see yourself in three years?"
    ]
  };

  createPage(
    "interview",
    "Interview Practice",
    "Generate questions and practice your answers.",
    `
      <div class="card extra-panel">
        <label for="interviewRole">Interview category</label>

        <select id="interviewRole">
          <option value="software">Software Developer</option>
          <option value="data">Data Science / AI</option>
          <option value="web">Web Developer</option>
          <option value="general">HR / General</option>
        </select>

        <button class="primary" id="generateInterview">
          Start Practice
        </button>

        <div id="interviewResult"></div>
      </div>
    `
  );

  $("generateInterview").onclick = () => {
    const category = $("interviewRole").value;

    const selected = category === "general"
      ? [...questions.general]
      : [
          questions.general[0],
          ...questions[category],
          questions.general[4],
          questions.general[6]
        ];

    const output = $("interviewResult");
    output.replaceChildren();

    selected.forEach((question, index) => {
      const item = document.createElement("div");
      item.className = "extra-question";

      const title = document.createElement("h3");
      title.textContent = `${index + 1}. ${question}`;

      const answer = document.createElement("textarea");
      answer.placeholder = "Write your practice answer...";
      answer.rows = 4;

      const done = document.createElement("label");
      done.className = "extra-check";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";

      done.append(
        checkbox,
        document.createTextNode("Practiced")
      );

      item.append(title, answer, done);
      output.appendChild(item);
    });
  };

  // TOOL 3: SKILLS ROADMAP

  const roadmaps = {
    software: [
      "Learn one programming language",
      "Understand arrays and strings",
      "Learn linked lists and stacks",
      "Practice sorting and searching",
      "Learn trees and graphs",
      "Understand SQL and databases",
      "Build a small project",
      "Prepare a resume",
      "Practice technical interviews"
    ],
    data: [
      "Learn Python fundamentals",
      "Learn NumPy and Pandas",
      "Understand basic statistics",
      "Learn data visualization",
      "Practice SQL",
      "Learn machine learning fundamentals",
      "Build a data analysis project",
      "Build an ML project",
      "Practice interview questions"
    ],
    web: [
      "Learn HTML",
      "Learn CSS",
      "Learn JavaScript",
      "Build responsive layouts",
      "Learn Git and GitHub",
      "Learn a frontend framework",
      "Build a portfolio",
      "Build a complete web project",
      "Prepare for interviews"
    ]
  };

  const roadmapKey = "placement_studio_roadmap_v1";

  function readProgress() {
    try {
      return JSON.parse(
        localStorage.getItem(roadmapKey) || "{}"
      ) || {};
    } catch {
      return {};
    }
  }

  let progress = readProgress();

  function saveProgress() {
    try {
      localStorage.setItem(
        roadmapKey,
        JSON.stringify(progress)
      );
    } catch {
      // The checklist still works during this session.
    }
  }

  createPage(
    "roadmap",
    "Skills Roadmap",
    "Track your learning progress for placement preparation.",
    `
      <div class="card extra-panel">
        <label for="roadmapRole">Choose your roadmap</label>

        <select id="roadmapRole">
          <option value="software">Software Developer</option>
          <option value="data">Data Science / AI</option>
          <option value="web">Web Developer</option>
        </select>

        <div class="extra-score" id="roadmapPercent">0%</div>

        <div class="extra-progress">
          <div id="roadmapBar" style="width:0%"></div>
        </div>

        <p id="roadmapCount"></p>

        <div id="roadmapTasks"></div>

        <button class="secondary" id="roadmapReset">
          Reset this roadmap
        </button>
      </div>
    `
  );

  function updateRoadmapProgress() {
    const role = $("roadmapRole").value;
    const tasks = roadmaps[role];

    const completed = tasks.filter(
      (_, index) => progress[`${role}_${index}`]
    ).length;

    const percent = Math.round(
      completed / tasks.length * 100
    );

    $("roadmapPercent").textContent = `${percent}%`;
    $("roadmapBar").style.width = `${percent}%`;

    $("roadmapCount").textContent =
      `${completed} of ${tasks.length} tasks completed`;
  }

  function renderRoadmap() {
    const role = $("roadmapRole").value;
    const container = $("roadmapTasks");

    container.replaceChildren();

    roadmaps[role].forEach((task, index) => {
      const key = `${role}_${index}`;

      const label = document.createElement("label");
      label.className = "extra-check extra-question";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = Boolean(progress[key]);

      checkbox.onchange = () => {
        progress[key] = checkbox.checked;
        saveProgress();
        updateRoadmapProgress();
      };

      label.append(
        checkbox,
        document.createTextNode(task)
      );

      container.appendChild(label);
    });

    updateRoadmapProgress();
  }

  $("roadmapRole").onchange = renderRoadmap;

  $("roadmapReset").onclick = () => {
    const role = $("roadmapRole").value;

    if (!confirm("Reset progress for this roadmap?")) return;

    roadmaps[role].forEach((_, index) => {
      delete progress[`${role}_${index}`];
    });

    saveProgress();
    renderRoadmap();
  };

  renderRoadmap();

})();
