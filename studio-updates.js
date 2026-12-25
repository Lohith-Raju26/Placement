(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const main = document.querySelector("main");
  const home = $("home");
  const nav = $("navigation");

  if (!main || !home || !nav) return;

  const escapeHTML = value => String(value).replace(
    /[&<>"']/g,
    c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[c]
  );

  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  const style = document.createElement("style");

  style.textContent = `
    .ps-up-grid {
      display:grid;
      grid-template-columns:repeat(auto-fit,minmax(210px,1fr));
      gap:16px;
      margin:20px 0;
    }

    .ps-up-panel {
      padding:22px;
      margin:16px 0;
    }

    .ps-up-panel label {
      display:block;
      margin:14px 0 7px;
      font-weight:600;
    }

    .ps-up-panel input:not([type=checkbox]),
    .ps-up-panel select,
    .ps-up-panel textarea {
      width:100%;
      box-sizing:border-box;
      margin-bottom:12px;
    }

    .ps-up-panel textarea {
      min-height:100px;
      resize:vertical;
    }

    .ps-up-actions {
      display:flex;
      flex-wrap:wrap;
      gap:10px;
      margin:16px 0;
    }

    .ps-up-result {
      padding:18px;
      border:1px solid rgba(128,128,128,.35);
      border-radius:14px;
      margin-top:16px;
      overflow-wrap:anywhere;
      white-space:pre-wrap;
    }

    .ps-up-result[hidden] {
      display:none !important;
    }

    .ps-up-tag {
      display:inline-block;
      font-size:12px;
      font-weight:700;
      padding:5px 10px;
      border-radius:20px;
      background:rgba(118,101,255,.14);
      margin-bottom:10px;
    }

    .ps-up-option {
      display:flex !important;
      align-items:center;
      gap:10px;
      padding:12px;
      border:1px solid rgba(128,128,128,.3);
      border-radius:10px;
      cursor:pointer;
    }

    .ps-up-score {
      font-size:34px;
      font-weight:800;
    }

    .ps-up-small {
      font-size:14px;
      opacity:.8;
    }

    .ps-up-bar {
      height:9px;
      border-radius:12px;
      overflow:hidden;
      background:rgba(128,128,128,.2);
      margin:12px 0;
    }

    .ps-up-bar > div {
      height:100%;
      background:#7665ff;
      transition:width .2s;
    }
  `;

  document.head.appendChild(style);

  const newTools = [
    {
      id:"hr-builder",
      name:"HR Answer Builder",
      icon:"✦",
      desc:"Build personalized interview answer templates."
    },
    {
      id:"placement-quiz",
      name:"Placement Quiz",
      icon:"◉",
      desc:"Test your technical knowledge with scored MCQs."
    },
    {
      id:"project-ideas",
      name:"Project Idea Generator",
      icon:"◇",
      desc:"Find portfolio projects by domain and difficulty."
    }
  ];

  function createPage(id, name, desc, html) {
    if ($(id)) return;

    const page = document.createElement("section");
    page.id = id;
    page.className = "page";
    page.hidden = true;

    page.innerHTML = `
      <div class="page-heading">
        <span class="eyebrow">FREE TOOL</span>
        <h2>${name}</h2>
        <p>${desc}</p>
      </div>
      ${html}
    `;

    main.appendChild(page);
  }

  function addNavigation() {
    const heading = document.createElement("div");
    heading.className = "section-heading";
    heading.innerHTML = `
      <span class="eyebrow">PLACEMENT TOOLKIT</span>
      <h2>Advanced free tools</h2>
    `;

    const grid = document.createElement("div");
    grid.className = "ps-up-grid";

    const plansNav = nav.querySelector('[onclick*="plans"]');

    newTools.forEach(tool => {
      const card = document.createElement("div");
      card.className = "card tool-card";

      card.innerHTML = `
        <div class="tool-icon">${tool.icon}</div>
        <span class="ps-up-tag">FREE</span>
        <h3>${tool.name}</h3>
        <p>${tool.desc}</p>
        <button class="primary"
          onclick="showPage('${tool.id}')">
          Open Tool →
        </button>
      `;

      grid.appendChild(card);

      const button = document.createElement("button");
      button.className = "nav";
      button.textContent = `${tool.icon} ${tool.name}`;
      button.setAttribute("onclick", `showPage('${tool.id}')`);

      nav.insertBefore(button, plansNav || null);
    });

    home.append(heading, grid);
  }

  // =====================================
  // TOOL 7: HR ANSWER BUILDER
  // =====================================

  createPage(
    "hr-builder",
    "HR Answer Builder",
    "Create interview answer drafts using your own details.",
    `
      <div class="card ps-up-panel">
        <label for="hrQuestion">Interview question</label>
        <select id="hrQuestion">
          <option value="intro">Tell me about yourself</option>
          <option value="hire">Why should we hire you?</option>
          <option value="strength">What are your strengths?</option>
          <option value="project">Explain your project</option>
          <option value="challenge">Describe a challenge</option>
          <option value="role">Why do you want this role?</option>
        </select>

        <label for="hrName">Your name</label>
        <input id="hrName" placeholder="Your name">

        <label for="hrRole">Target role</label>
        <input id="hrRole" placeholder="Software Developer">

        <label for="hrEducation">Education</label>
        <input id="hrEducation" placeholder="B.Tech CSE">

        <label for="hrSkills">Your actual skills</label>
        <input id="hrSkills" placeholder="Python, SQL, HTML">

        <label for="hrProject">Project or achievement</label>
        <textarea id="hrProject"
          placeholder="Describe what you actually built or achieved."></textarea>

        <label for="hrExtra">Additional details</label>
        <textarea id="hrExtra"
          placeholder="Your strengths, challenge, actions or results."></textarea>

        <div class="ps-up-actions">
          <button class="primary" id="hrGenerate">
            Build Answer
          </button>
          <button class="secondary" id="hrCopy">
            Copy Answer
          </button>
          <button class="secondary" id="hrSave">
            Save Draft
          </button>
        </div>

        <div id="hrResult" class="ps-up-result" hidden></div>
        <p id="hrStatus" class="ps-up-small"></p>
      </div>
    `
  );

  let hrAnswer = "";

  const hrFields = [
    "hrQuestion","hrName","hrRole","hrEducation",
    "hrSkills","hrProject","hrExtra"
  ];

  const hrDraft = read("ps_hr_draft_v1", {});

  hrFields.forEach(id => {
    if (typeof hrDraft[id] === "string") {
      $(id).value = hrDraft[id];
    }
  });

  $("hrGenerate").onclick = () => {
    const name = $("hrName").value.trim() || "[Your name]";
    const role = $("hrRole").value.trim() || "[Target role]";
    const education = $("hrEducation").value.trim() || "[Education]";
    const skills = $("hrSkills").value.trim() || "[Your skills]";
    const project = $("hrProject").value.trim() || "[Your project]";
    const extra = $("hrExtra").value.trim() || "[Add your own details]";

    const answers = {
      intro:
        `My name is ${name}. My educational background is ${education}. ` +
        `My skills include ${skills}. One project I would like to discuss is ${project}. ` +
        `I am interested in opportunities as a ${role}. ${extra}`,

      hire:
        `I am interested in the ${role} position. My relevant skills include ${skills}. ` +
        `A project that demonstrates my abilities is ${project}. ` +
        `I would like to apply these skills to the responsibilities of this role. ${extra}`,

      strength:
        `My relevant strengths include ${skills}. ` +
        `One example of using these skills is ${project}. ` +
        `This experience helped me develop my abilities. ${extra}`,

      project:
        `A project I would like to explain is ${project}. ` +
        `The skills and technologies involved include ${skills}. ` +
        `My contribution, challenges and results were: ${extra}.`,

      challenge:
        `One challenge I faced was ${extra}. ` +
        `A related experience was ${project}. ` +
        `The actions I took were [describe your actions], and the result was [describe the outcome].`,

      role:
        `I am interested in the ${role} role because [your genuine reason]. ` +
        `My background in ${education} and skills in ${skills} relate to this opportunity. ` +
        `My experience with ${project} is an example of my interest. ${extra}`
    };

    hrAnswer = answers[$("hrQuestion").value];

    $("hrResult").hidden = false;
    $("hrResult").textContent = hrAnswer;
    $("hrStatus").textContent =
      "Edit your details and generate again. Use only truthful information.";
  };

  $("hrCopy").onclick = async () => {
    if (!hrAnswer) {
      $("hrStatus").textContent = "Build an answer first.";
      return;
    }

    try {
      await navigator.clipboard.writeText(hrAnswer);
      $("hrStatus").textContent = "Answer copied.";
    } catch {
      $("hrStatus").textContent =
        "Copy unavailable. Select the answer text manually.";
    }
  };

  $("hrSave").onclick = () => {
    const draft = {};

    hrFields.forEach(id => {
      draft[id] = $(id).value;
    });

    $("hrStatus").textContent = save("ps_hr_draft_v1", draft)
      ? "Draft saved in this browser."
      : "Browser storage is unavailable.";
  };

  // =====================================
  // TOOL 8: PLACEMENT QUIZ
  // =====================================

  const quizBank = {
    programming: [
      ["Which structure follows LIFO?",
        ["Queue","Stack","Graph","Tree"],1,
        "A stack removes the most recently added item first."],

      ["What is the time complexity of binary search?",
        ["O(n)","O(n²)","O(log n)","O(1)"],2,
        "Binary search halves the search space at each step."],

      ["Which OOP concept combines data and methods?",
        ["Encapsulation","Sorting","Iteration","Compilation"],0,
        "Encapsulation groups data and related behavior."],

      ["Which structure follows FIFO?",
        ["Stack","Queue","Heap","Tree"],1,
        "A queue removes the earliest added item first."],

      ["What is a function?",
        ["A reusable block of code","A database row","A file extension","A network cable"],0,
        "A function groups instructions for a specific task."],

      ["Which traversal uses a queue?",
        ["BFS","DFS","Selection sort","Insertion sort"],0,
        "Breadth-first search visits nodes level by level."]
    ],

    database: [
      ["Which SQL command retrieves data?",
        ["DELETE","SELECT","DROP","UPDATE"],1,
        "SELECT retrieves rows from tables."],

      ["What uniquely identifies a row?",
        ["Foreign key","Primary key","Index name","Column type"],1,
        "A primary key uniquely identifies a row."],

      ["Which clause filters rows?",
        ["ORDER BY","WHERE","GROUP BY","SELECT"],1,
        "WHERE filters rows according to a condition."],

      ["What does a foreign key do?",
        ["Links related tables","Deletes all data","Sorts a table","Creates a password"],0,
        "Foreign keys reference keys in related tables."],

      ["Which operation combines related rows?",
        ["JOIN","DROP","TRUNCATE","ALTER"],0,
        "JOIN combines rows from related tables."],

      ["Why is normalization used?",
        ["To reduce redundancy","To add duplicate rows","To remove all keys","To increase repetition"],0,
        "Normalization reduces redundancy and update anomalies."]
    ],

    web: [
      ["What does HTML define?",
        ["Page structure","Database backups","Server hardware","Network speed"],0,
        "HTML describes the structure of a page."],

      ["Which language styles web pages?",
        ["SQL","CSS","Python","C"],1,
        "CSS controls visual presentation."],

      ["Which keyword declares a block-scoped variable?",
        ["let","print","return","import"],0,
        "let declares a block-scoped variable."],

      ["Which CSS layout is useful for two-dimensional layouts?",
        ["Grid","Float","Inline","Static"],0,
        "CSS Grid supports rows and columns."],

      ["Which element creates a hyperlink?",
        ["<p>","<a>","<div>","<span>"],1,
        "The anchor element creates a hyperlink."],

      ["What does responsive design mean?",
        ["Adapts to screen sizes","Only works on desktop","Uses no CSS","Requires a database"],0,
        "Responsive layouts adapt to different screen sizes."]
    ],

    aiml: [
      ["Which learning uses labeled examples?",
        ["Supervised learning","Unsupervised learning","Clustering only","Random guessing"],0,
        "Supervised learning uses input-output examples."],

      ["What is overfitting?",
        ["Poor generalization despite fitting training data","Missing all training data","A file format","A database key"],0,
        "An overfit model learns training-specific patterns."],

      ["Which task predicts a continuous value?",
        ["Regression","Classification","Clustering","Tokenization"],0,
        "Regression predicts numerical values."],

      ["Which is a clustering algorithm?",
        ["K-means","Linear regression","Binary search","Bubble sort"],0,
        "K-means groups similar observations."],

      ["What does a test dataset help measure?",
        ["Generalization","File size","Screen resolution","Number of folders"],0,
        "Test data helps evaluate performance on unseen examples."],

      ["What is a feature?",
        ["An input variable","A model error only","A file extension","A final score"],0,
        "Features are input attributes used by a model."]
    ]
  };

  createPage(
    "placement-quiz",
    "Placement Quiz",
    "Practice technical MCQs and review your results.",
    `
      <div class="card ps-up-panel">
        <label for="quizDomain">Subject</label>
        <select id="quizDomain">
          <option value="programming">Programming & DSA</option>
          <option value="database">DBMS & SQL</option>
          <option value="web">Web Development</option>
          <option value="aiml">AI & ML</option>
        </select>

        <button class="primary" id="quizStart">Start Quiz</button>
        <div id="quizBody"></div>
        <div id="quizResult" class="ps-up-result" hidden></div>
      </div>
    `
  );

  let activeQuiz = [];

  function shuffle(items) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  $("quizStart").onclick = () => {
    activeQuiz = shuffle(quizBank[$("quizDomain").value]);
    const body = $("quizBody");

    body.replaceChildren();
    $("quizResult").hidden = true;

    activeQuiz.forEach((q, index) => {
      const card = document.createElement("div");
      card.className = "ps-up-result";

      card.innerHTML = `
        <h3>${index + 1}. ${escapeHTML(q[0])}</h3>
        ${q[1].map((option, i) => `
          <label class="ps-up-option">
            <input type="radio" name="psQuiz${index}" value="${i}">
            ${escapeHTML(option)}
          </label>
        `).join("")}
      `;

      body.appendChild(card);
    });

    const submit = document.createElement("button");
    submit.className = "primary";
    submit.textContent = "Submit Quiz";
    submit.style.marginTop = "16px";
    submit.onclick = gradeQuiz;
    body.appendChild(submit);
  };

  function gradeQuiz() {
    let correct = 0;
    let unanswered = 0;
    const review = [];

    activeQuiz.forEach((q, index) => {
      const selected = document.querySelector(
        `input[name="psQuiz${index}"]:checked`
      );

      if (!selected) unanswered++;

      const isCorrect = selected && Number(selected.value) === q[2];

      if (isCorrect) correct++;

      review.push(`
        <div class="ps-up-result">
          <strong>${index + 1}. ${escapeHTML(q[0])}</strong>
          <p>${isCorrect ? "Correct" : "Incorrect or unanswered"}</p>
          <p>Answer: ${escapeHTML(q[1][q[2]])}</p>
          <p>${escapeHTML(q[3])}</p>
        </div>
      `);
    });

    const percent = Math.round(correct / activeQuiz.length * 100);

    const result = $("quizResult");
    result.hidden = false;
    result.innerHTML = `
      <div class="ps-up-score">${percent}%</div>
      <p>${correct}/${activeQuiz.length} correct · ${unanswered} unanswered</p>
      <div class="ps-up-bar"><div style="width:${percent}%"></div></div>
      <h3>Answer review</h3>
      ${review.join("")}
    `;

    const history = read("ps_quiz_history_v1", []);
    const entries = Array.isArray(history) ? history : [];

    entries.push({
      domain:$("quizDomain").value,
      correct,
      total:activeQuiz.length,
      date:new Date().toISOString()
    });

    save("ps_quiz_history_v1", entries.slice(-30));
    result.scrollIntoView({behavior:"smooth",block:"start"});
  }

  // =====================================
  // TOOL 9: PROJECT IDEA GENERATOR
  // =====================================

  const ideas = [
    ["Web","Beginner","Study Planner",
      "HTML, CSS, JavaScript",
      "Create a planner with subjects, tasks and completion tracking."],

    ["Web","Intermediate","Placement Dashboard",
      "JavaScript, SQL, backend",
      "Track applications, interviews and company information."],

    ["Web","Advanced","Collaborative Workspace",
      "React, backend, database",
      "Build a shared workspace with projects, tasks and updates."],

    ["AI & ML","Beginner","Student Score Predictor",
      "Python, Pandas, scikit-learn",
      "Train a simple model using a suitable public dataset."],

    ["AI & ML","Intermediate","Document Classifier",
      "Python, NLP, scikit-learn",
      "Classify text documents into categories."],

    ["AI & ML","Advanced","Recommendation Engine",
      "Python, ML, database",
      "Recommend items using user interactions and item features."],

    ["Data","Beginner","Sales Dashboard",
      "Python, Pandas, charts",
      "Analyze a public sales dataset and display trends."],

    ["Data","Intermediate","Expense Analyzer",
      "Python, SQL, visualization",
      "Analyze categorized expenses and monthly patterns."],

    ["Data","Advanced","Demand Forecasting",
      "Python, time series, SQL",
      "Forecast demand using historical public data."],

    ["Software","Beginner","CLI Task Manager",
      "Python, JSON",
      "Create, edit, complete and save tasks in a terminal app."],

    ["Software","Intermediate","Library Management System",
      "C++ or Python, SQL",
      "Manage books, borrowing and return records."],

    ["Software","Advanced","Desktop Project Manager",
      "Python, GUI, SQLite",
      "Build a desktop app for tasks, projects and deadlines."]
  ];

  createPage(
    "project-ideas",
    "Project Idea Generator",
    "Choose a project suitable for your skills and portfolio.",
    `
      <div class="card ps-up-panel">
        <label for="ideaDomain">Domain</label>
        <select id="ideaDomain">
          <option>Web</option>
          <option>AI &amp; ML</option>
          <option>Data</option>
          <option>Software</option>
        </select>

        <label for="ideaLevel">Difficulty</label>
        <select id="ideaLevel">
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>

        <button class="primary" id="ideaGenerate">
          Find Project
        </button>

        <div id="ideaResult" class="ps-up-result" hidden></div>
      </div>
    `
  );

  $("ideaGenerate").onclick = () => {
    const domain = $("ideaDomain").value;
    const level = $("ideaLevel").value;

    const matches = ideas.filter(
      idea => idea[0] === domain && idea[1] === level
    );

    const result = $("ideaResult");
    result.hidden = false;

    if (!matches.length) {
      result.textContent = "No matching project found.";
      return;
    }

    const idea = matches[Math.floor(Math.random() * matches.length)];

    result.innerHTML = `
      <span class="ps-up-tag">${escapeHTML(idea[1])}</span>
      <h3>${escapeHTML(idea[2])}</h3>
      <p><strong>Technology:</strong> ${escapeHTML(idea[3])}</p>
      <p>${escapeHTML(idea[4])}</p>
      <h3>Build plan</h3>
      <ol>
        <li>Define the problem and required features.</li>
        <li>Sketch the interface and data structure.</li>
        <li>Build the main functionality.</li>
        <li>Test with sample inputs.</li>
        <li>Write a README and publish your project.</li>
      </ol>
      <h3>Portfolio checklist</h3>
      <p>Working demo · Screenshots · Source code · Clear explanation</p>
    `;
  };

  // =====================================
  // UPGRADE: INTERVIEW ANSWER AUTOSAVE
  // =====================================

  const interviewResult = $("interviewResult");
  const interviewRole = $("interviewRole");
  const interviewStart = $("generateInterview");

  if (interviewResult && interviewRole && interviewStart) {
    const key = "ps_interview_answers_v1";
    let answers = read(key, {});

    if (!answers || typeof answers !== "object") answers = {};

    const getItems = () =>
      [...interviewResult.querySelectorAll(".extra-question")];

    function restoreAnswers() {
      const role = interviewRole.value;

      getItems().forEach((item, index) => {
        const id = `${role}_${index}`;
        const stored = answers[id];

        if (!stored) return;

        const textarea = item.querySelector("textarea");
        const checkbox = item.querySelector('input[type="checkbox"]');

        if (textarea) textarea.value = stored.answer || "";
        if (checkbox) checkbox.checked = Boolean(stored.done);
      });
    }

    interviewStart.addEventListener("click", restoreAnswers);

    function saveAnswers() {
      const role = interviewRole.value;

      getItems().forEach((item, index) => {
        answers[`${role}_${index}`] = {
          answer:item.querySelector("textarea")?.value || "",
          done:Boolean(item.querySelector('input[type="checkbox"]')?.checked)
        };
      });

      save(key, answers);
    }

    interviewResult.addEventListener("input", saveAnswers);
    interviewResult.addEventListener("change", saveAnswers);
  }

  // =====================================
  // UPGRADE: ATS RESUME CHECKER
  // =====================================

  const atsRun = $("atsRun");
  const atsResult = $("atsResult");

  if (atsRun && atsResult) {
    const extra = document.createElement("div");
    extra.id = "psAtsExtra";
    extra.className = "ps-up-result";
    extra.hidden = true;

    atsResult.insertAdjacentElement("afterend", extra);

    atsRun.addEventListener("click", () => {
      const resume = $("atsResume").value.trim();
      const job = $("atsJob").value.trim();

      if (!resume || !job) {
        extra.hidden = true;
        return;
      }

      const checks = [
        ["Contact email", /[^\s@]+@[^\s@]+\.[^\s@]+/.test(resume)],
        ["Education section", /education|degree|university|college/i.test(resume)],
        ["Projects or experience", /project|internship|experience/i.test(resume)],
        ["Skills section", /skills|technologies|technical/i.test(resume)],
        ["Achievement or result", /\d+\s*%|improved|achieved|reduced|increased/i.test(resume)],
        ["Action verbs", /developed|built|created|implemented|designed|managed/i.test(resume)]
      ];

      const passed = checks.filter(c => c[1]).length;

      extra.hidden = false;
      extra.innerHTML = `
        <h3>Resume quality checklist</h3>
        <p>${passed} of ${checks.length} checks found in your text.</p>
        ${checks.map(([label, ok]) => `
          <p>${ok ? "✓" : "○"} ${escapeHTML(label)}</p>
        `).join("")}
        <p class="ps-up-small">
          These are text-based suggestions, not a guarantee of ATS approval.
          Add information only when it is accurate.
        </p>
      `;
    });

    $("atsClear")?.addEventListener("click", () => {
      extra.hidden = true;
    });
  }

  addNavigation();

})();
