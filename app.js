(() => {
  "use strict";

  // SUPABASE CONFIGURATION
  const SUPABASE_URL = "https://gbmavjitcczyguquqgrl.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Pk1FgM-KtkA2sX28o--v8w_4GXuW-Sf";

  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = "placement-studio-v4";

  const titles = {
    dashboard: "Dashboard",
    resume: "Resume Studio",
    "job-match": "Job Match Engine",
    "cover-letter": "Cover Letter",
    applications: "Application Tracker",
    interview: "Mock Interview",
    aptitude: "Aptitude Tests",
    "company-packs": "Company Packs",
    planner: "Preparation Planner",
    plans: "Plans & Pricing",
    creator: "About Creator"
  };

  const defaults = {
    resumes: [],
    applications: [],
    tasks: [],
    interviewHistory: [],
    quizHistory: []
  };

  let state = load();
  let currentPage = "dashboard";
  let resumeDraft = {};
  let editingResume = null;
  let editingApplication = null;
  let quizIndex = 0;
  let quizScore = 0;
  let quizActive = false;
  let toastTimer;

  function load() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "{}"
      );

      return { ...defaults, ...saved };
    } catch {
      return { ...defaults };
    }
  }

  function save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state)
      );
    } catch {
      toast("Unable to save in this browser.");
    }

    updateStats();
  }

  function uid() {
    return Date.now().toString(36) +
      Math.random().toString(36).slice(2, 9);
  }

  function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function toast(message) {
    const el = $("toast");
    if (!el) return;

    el.textContent = message;
    el.hidden = false;

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2500);
  }

  function updateStats() {
    if ($("statApplications")) {
      $("statApplications").textContent =
        state.applications.length;
    }

    if ($("statResumes")) {
      $("statResumes").textContent =
        state.resumes.length;
    }

    if ($("statTasks")) {
      $("statTasks").textContent =
        state.tasks.filter((task) => task.done).length;
    }
  }

  function closeMenu() {
    $("sidebar")?.classList.remove("open");
    $("sidebarOverlay")?.classList.remove("open");
    $("menuToggle")?.setAttribute("aria-expanded", "false");
  }

  function toggleMenu() {
    const sidebar = $("sidebar");
    if (!sidebar) return;

    const open = sidebar.classList.toggle("open");

    $("sidebarOverlay")?.classList.toggle("open", open);
    $("menuToggle")?.setAttribute(
      "aria-expanded",
      String(open)
    );
  }

  function navigate(page) {
    if (!Object.hasOwn(titles, page) || !$(page)) {
      toast("Page not found.");
      return;
    }

    document.querySelectorAll(".page").forEach((el) => {
      el.hidden = el.id !== page;
    });

    document.querySelectorAll(".nav-link").forEach((el) => {
      const active = el.dataset.page === page;

      el.classList.toggle("active", active);

      if (active) {
        el.setAttribute("aria-current", "page");
      } else {
        el.removeAttribute("aria-current");
      }
    });

    currentPage = page;

    if ($("pageTitle")) {
      $("pageTitle").textContent = titles[page];
    }

    closeMenu();
    updateStats();

    const renderers = {
      resume: renderResume,
      "job-match": renderMatch,
      "cover-letter": renderCover,
      applications: renderApplications,
      interview: renderInterview,
      aptitude: renderAptitude,
      "company-packs": renderCompanies,
      planner: renderPlanner
    };

    if (renderers[page]) {
      renderers[page]();
    }

    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function field(label, id, placeholder = "", value = "", type = "text") {
    return `
      <div class="form-field">
        <label for="${id}">${label}</label>
        <input
          id="${id}"
          type="${type}"
          placeholder="${escapeHTML(placeholder)}"
          value="${escapeHTML(value)}"
        >
      </div>
    `;
  }

  function area(label, id, placeholder = "", value = "") {
    return `
      <div class="form-field full-width">
        <label for="${id}">${label}</label>
        <textarea
          id="${id}"
          placeholder="${escapeHTML(placeholder)}"
        >${escapeHTML(value)}</textarea>
      </div>
    `;
  }

  function value(id) {
    return $(id)?.value.trim() || "";
  }

  function button(label, action, secondary = false, extra = "") {
    return `
      <button
        type="button"
        class="btn ${secondary ? "btn-secondary" : ""}"
        data-action="${action}"
        ${extra}
      >${label}</button>
    `;
  }

  function result(id, message = "Your result will appear here.") {
    return `<div class="result-panel" id="${id}">${message}</div>`;
  }

  function sectionText(title, content) {
    if (!content) return "";

    return `
      <h3>${title}</h3>
      <p style="white-space:pre-wrap">${escapeHTML(content)}</p>
    `;
  }

  // =====================================================
  // RESUME STUDIO
  // =====================================================

  function renderResume() {
    const el = $("resumeWorkspace");
    if (!el) return;

    const d = resumeDraft;

    el.innerHTML = `
      <div class="split-layout">
        <div class="card resume-editor">
          <h2>Resume Editor</h2>
          <p>Enter your details to build your resume.</p>

          <div class="form-grid" style="margin-top:18px">
            ${field("Full name", "rName", "Your name", d.name)}
            ${field("Professional title", "rTitle", "Software Developer", d.title)}
            ${field("Email", "rEmail", "Email address", d.email, "email")}
            ${field("Phone", "rPhone", "Phone number", d.phone)}
            ${field("Location", "rLocation", "City, State", d.location)}
            ${field("Portfolio / LinkedIn", "rLink", "Profile URL", d.link)}
            ${area("Professional Summary", "rSummary", "Write a short introduction", d.summary)}
            ${area("Education", "rEducation", "Degree, college, year", d.education)}
            ${area("Skills", "rSkills", "Python, HTML, SQL...", d.skills)}
            ${area("Projects", "rProjects", "Project name and contribution", d.projects)}
            ${area("Experience", "rExperience", "Internships or work experience", d.experience)}
            ${area("Certifications", "rCertifications", "Relevant certifications", d.certifications)}
          </div>

          <div class="form-actions">
            ${button("Save Resume", "save-resume")}
            ${button("New Resume", "new-resume", true)}
            ${button("Print / PDF", "print-resume", true)}
          </div>
        </div>

        <div>
          <div class="resume-paper" id="resumePaper"></div>

          <div class="card" style="margin-top:18px">
            <h2>Saved Resumes</h2>
            <div class="item-list" id="versionList"></div>
          </div>
        </div>
      </div>
    `;

    updateResumePreview();
    renderVersions();
  }

  function readResume() {
    return {
      name: value("rName"),
      title: value("rTitle"),
      email: value("rEmail"),
      phone: value("rPhone"),
      location: value("rLocation"),
      link: value("rLink"),
      summary: value("rSummary"),
      education: value("rEducation"),
      skills: value("rSkills"),
      projects: value("rProjects"),
      experience: value("rExperience"),
      certifications: value("rCertifications")
    };
  }

  function updateResumePreview() {
    if (!$("resumePaper")) return;

    resumeDraft = readResume();
    const d = resumeDraft;

    $("resumePaper").innerHTML = `
      <h2>${escapeHTML(d.name || "Your Name")}</h2>
      <p>${escapeHTML(d.title || "Professional Title")}</p>
      <p style="font-size:12px">
        ${[d.email, d.phone, d.location, d.link]
          .filter(Boolean)
          .map(escapeHTML)
          .join(" | ")}
      </p>
      ${sectionText("Summary", d.summary)}
      ${sectionText("Education", d.education)}
      ${sectionText("Skills", d.skills)}
      ${sectionText("Projects", d.projects)}
      ${sectionText("Experience", d.experience)}
      ${sectionText("Certifications", d.certifications)}
    `;
  }

  function renderVersions() {
    const el = $("versionList");
    if (!el) return;

    el.innerHTML = state.resumes.length
      ? state.resumes.map((r) => `
          <div class="item-row">
            <div>
              <strong>${escapeHTML(r.name)}</strong>
              <p>${escapeHTML(r.title || "Resume")}</p>
            </div>
            <div class="actions" style="margin:0">
              ${button("Edit", "edit-resume", true, `data-id="${escapeHTML(r.id)}"`)}
              ${button("Delete", "delete-resume", true, `data-id="${escapeHTML(r.id)}"`)}
            </div>
          </div>
        `).join("")
      : "<p>No saved resumes yet.</p>";
  }

  function saveResume() {
    const d = readResume();

    if (!d.name) {
      toast("Enter your name first.");
      return;
    }

    const record = {
      ...d,
      id: editingResume || uid()
    };

    const index = state.resumes.findIndex(
      (r) => r.id === record.id
    );

    if (index >= 0) {
      state.resumes[index] = record;
    } else {
      state.resumes.push(record);
    }

    editingResume = record.id;
    resumeDraft = d;

    save();
    renderVersions();
    toast("Resume saved.");
  }

  // =====================================================
  // JOB MATCH ENGINE
  // =====================================================

  const skillBank = [
    "Python", "Java", "JavaScript", "C++", "SQL",
    "HTML", "CSS", "React", "Node.js", "Git",
    "GitHub", "Machine Learning", "Deep Learning",
    "Data Analysis", "Excel", "Power BI",
    "Communication", "Leadership", "Teamwork",
    "Problem Solving", "Docker", "AWS", "Linux",
    "DBMS", "Data Structures", "Algorithms",
    "REST API", "TensorFlow", "Pandas"
  ];

  function renderMatch() {
    $("matchWorkspace").innerHTML = `
      <div class="card">
        <h2>Resume Match Analyzer</h2>
        <div class="form-grid" style="margin-top:18px">
          ${area("Resume Text", "matchResume", "Paste your resume", resumeDraftText())}
          ${area("Job Description", "matchJob", "Paste the job requirements")}
        </div>
        <div class="form-actions">
          ${button("Analyze Match", "analyze-match")}
        </div>
        ${result("matchResult")}
      </div>
    `;
  }

  function resumeDraftText() {
    const r = state.resumes[0] || resumeDraft;
    return Object.values(r || {}).join("\n");
  }

  function analyzeMatch() {
    const resume = value("matchResume").toLowerCase();
    const job = value("matchJob").toLowerCase();

    if (!resume || !job) {
      toast("Enter both resume and job description.");
      return;
    }

    const required = skillBank.filter(
      (skill) => job.includes(skill.toLowerCase())
    );

    const matched = required.filter(
      (skill) => resume.includes(skill.toLowerCase())
    );

    const missing = required.filter(
      (skill) => !resume.includes(skill.toLowerCase())
    );

    if (!required.length) {
      $("matchResult").textContent =
        "No recognized skills found in the job description. Add more specific skill requirements.";
      return;
    }

    const score = Math.round(
      matched.length / required.length * 100
    );

    $("matchResult").innerHTML = `
      <h2>${score}% Keyword Match</h2>
      <div class="progress-track">
        <div class="progress-fill" style="width:${score}%"></div>
      </div>
      <h3 style="margin-top:16px">Matched Skills</h3>
      ${matched.map((s) => `<span class="chip">${escapeHTML(s)}</span>`).join("") || "None"}
      <h3 style="margin-top:16px">Missing Keywords</h3>
      ${missing.map((s) => `<span class="chip">${escapeHTML(s)}</span>`).join("") || "None"}
      <p style="margin-top:14px">
        Include relevant skills only if you genuinely have them.
        This is a keyword estimate, not an employer's ATS score.
      </p>
    `;
  }

  // =====================================================
  // COVER LETTER
  // =====================================================

  function renderCover() {
    $("coverWorkspace").innerHTML = `
      <div class="card">
        <div class="form-grid">
          ${field("Your Name", "cName", "Full name", resumeDraft.name)}
          ${field("Company", "cCompany", "Company name")}
          ${field("Job Role", "cRole", "Software Engineer")}
          ${field("College / Background", "cBackground", "Your background")}
          ${area("Relevant Skills", "cSkills", "Skills relevant to the role", resumeDraft.skills)}
          ${area("Relevant Project", "cProject", "Describe one relevant project", resumeDraft.projects)}
        </div>
        <div class="form-actions">
          ${button("Generate Letter", "generate-cover")}
          ${button("Copy Letter", "copy-cover", true)}
        </div>
        ${result("coverResult")}
      </div>
    `;
  }

  function generateCover() {
    const name = value("cName");
    const company = value("cCompany");
    const role = value("cRole");

    if (!name || !company || !role) {
      toast("Enter your name, company and role.");
      return;
    }

    const background = value("cBackground");
    const skills = value("cSkills");
    const project = value("cProject");

    $("coverResult").textContent =
`Dear Hiring Manager,

I am writing to apply for the ${role} position at ${company}. I am interested in contributing my skills and learning through this opportunity.

${background ? `My background includes ${background}. ` : ""}${skills ? `My relevant skills include ${skills}.` : "I am eager to apply my knowledge and develop my professional skills."}

${project ? `One relevant project from my experience is ${project}.` : "I would welcome the opportunity to discuss my experience and suitability for the role."}

Thank you for considering my application. I look forward to the opportunity to discuss my qualifications.

Sincerely,
${name}`;
  }

  async function copyText(text) {
    if (!text || text === "Your result will appear here.") {
      toast("Generate a result first.");
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      toast("Copied to clipboard.");
    } catch {
      toast("Clipboard unavailable. Select and copy the text.");
    }
  }

  // =====================================================
  // APPLICATION TRACKER
  // =====================================================

  const statuses = [
    "Interested", "Applied", "Assessment",
    "Interview", "Selected", "Rejected"
  ];

  function renderApplications() {
    const d = state.applications.find(
      (a) => a.id === editingApplication
    ) || {};

    $("applicationWorkspace").innerHTML = `
      <div class="card">
        <h2>${editingApplication ? "Edit Application" : "Add Application"}</h2>
        <div class="form-grid" style="margin-top:16px">
          ${field("Company", "aCompany", "Company name", d.company)}
          ${field("Job Role", "aRole", "Job title", d.role)}
          ${field("Deadline", "aDeadline", "", d.deadline, "date")}
          <div class="form-field">
            <label for="aStatus">Status</label>
            <select id="aStatus">
              ${statuses.map((s) => `
                <option ${d.status === s ? "selected" : ""}>${s}</option>
              `).join("")}
            </select>
          </div>
          ${area("Notes", "aNotes", "Application details", d.notes)}
        </div>
        <div class="form-actions">
          ${button("Save Application", "save-application")}
          ${button("Clear", "clear-application", true)}
        </div>
      </div>

      <div class="card" style="margin-top:20px">
        <h2>Application Records</h2>
        <div class="item-list">
          ${state.applications.length
            ? state.applications.map((a) => `
              <div class="item-row">
                <div>
                  <strong>${escapeHTML(a.company)}</strong>
                  <p>${escapeHTML(a.role)}</p>
                  <span class="chip">${escapeHTML(a.status)}</span>
                  <p>${escapeHTML(a.deadline || "No deadline")}</p>
                  <p>${escapeHTML(a.notes)}</p>
                </div>
                <div class="actions" style="margin:0">
                  ${button("Edit", "edit-application", true, `data-id="${escapeHTML(a.id)}"`)}
                  ${button("Delete", "delete-application", true, `data-id="${escapeHTML(a.id)}"`)}
                </div>
              </div>
            `).join("")
            : "<p>No applications added yet.</p>"}
        </div>
      </div>
    `;
  }

  function saveApplication() {
    const company = value("aCompany");
    const role = value("aRole");

    if (!company || !role) {
      toast("Enter company and job role.");
      return;
    }

    const record = {
      id: editingApplication || uid(),
      company,
      role,
      deadline: value("aDeadline"),
      status: value("aStatus"),
      notes: value("aNotes")
    };

    const index = state.applications.findIndex(
      (a) => a.id === record.id
    );

    if (index >= 0) {
      state.applications[index] = record;
    } else {
      state.applications.push(record);
    }

    editingApplication = null;
    save();
    renderApplications();
    toast("Application saved.");
  }

  // =====================================================
  // MOCK INTERVIEW
  // =====================================================

  const interviewQuestions = {
    HR: [
      "Tell me about yourself.",
      "Why should we hire you?",
      "What are your strengths?",
      "Describe a challenge you overcame.",
      "Why do you want this role?",
      "Describe a situation where you worked in a team."
    ],
    Technical: [
      "Explain object-oriented programming.",
      "What is the difference between a primary key and a foreign key?",
      "Explain the difference between arrays and linked lists.",
      "What is an API?",
      "Explain supervised learning.",
      "What is normalization in DBMS?"
    ],
    Projects: [
      "Explain your most important project.",
      "What problem does your project solve?",
      "What was your individual contribution?",
      "What would you improve in your project?"
    ]
  };

  function renderInterview() {
    $("interviewWorkspace").innerHTML = `
      <div class="card">
        <h2>Interview Practice</h2>
        <div class="form-field" style="margin-top:15px">
          <label for="iCategory">Category</label>
          <select id="iCategory">
            <option>HR</option>
            <option>Technical</option>
            <option>Projects</option>
          </select>
        </div>
        <div class="form-actions">
          ${button("Load Questions", "load-interview")}
        </div>
        <div id="interviewQuestions" class="item-list"></div>
        <div id="interviewAnswerArea" hidden>
          <div class="form-grid" style="margin-top:18px">
            ${area("Your Answer", "iAnswer", "Type your practice answer")}
          </div>
          <div class="form-actions">
            ${button("Review Answer", "review-interview")}
          </div>
          ${result("interviewResult")}
        </div>
      </div>
    `;

    loadInterview();
  }

  function loadInterview() {
    const questions = interviewQuestions[value("iCategory")] || [];

    $("interviewQuestions").innerHTML = questions.map(
      (q, i) => `
        <button class="btn btn-secondary"
          data-action="select-question"
          data-question="${escapeHTML(q)}"
          style="justify-content:flex-start;text-align:left">
          ${i + 1}. ${escapeHTML(q)}
        </button>
      `
    ).join("");

    $("interviewAnswerArea").hidden = true;
  }

  let selectedQuestion = "";

  function reviewInterview() {
    const answer = value("iAnswer");

    if (!answer) {
      toast("Write your answer first.");
      return;
    }

    const words = answer.split(/\s+/).filter(Boolean).length;

    const hasExample = /example|project|when|during|situation/i.test(answer);
    const hasResult = /result|improved|achieved|learned|success/i.test(answer);

    $("interviewResult").innerHTML = `
      <h3>Practice Review</h3>
      <p>Question: ${escapeHTML(selectedQuestion)}</p>
      <p>Word count: ${words}</p>
      <p>${words < 25
        ? "Consider adding more detail."
        : "Your answer has enough length to develop an explanation."}</p>
      <p>${hasExample
        ? "An example-related term was detected."
        : "Try including a relevant example."}</p>
      <p>${hasResult
        ? "A result-related term was detected."
        : "Where relevant, explain the outcome."}</p>
      <p>Review for accuracy, clarity and relevance before using this answer.</p>
    `;

    state.interviewHistory.push({
      question: selectedQuestion,
      answer,
      date: new Date().toISOString()
    });

    save();
    toast("Practice answer saved.");
  }

  // =====================================================
  // APTITUDE TESTS
  // =====================================================

  const quiz = [
    {
      q: "What is 25% of 240?",
      options: ["40", "50", "60", "80"],
      answer: 2,
      why: "240 × 25 / 100 = 60."
    },
    {
      q: "Find the next number: 2, 4, 8, 16, ?",
      options: ["20", "24", "30", "32"],
      answer: 3,
      why: "Each number is multiplied by 2."
    },
    {
      q: "A car travels 120 km in 2 hours. Find its average speed.",
      options: ["40 km/h", "60 km/h", "80 km/h", "120 km/h"],
      answer: 1,
      why: "Speed = distance / time = 120 / 2."
    },
    {
      q: "Choose the synonym of 'Rapid'.",
      options: ["Slow", "Fast", "Weak", "Quiet"],
      answer: 1,
      why: "Rapid means fast."
    },
    {
      q: "What is the average of 10, 20 and 30?",
      options: ["15", "20", "25", "30"],
      answer: 1,
      why: "(10 + 20 + 30) / 3 = 20."
    },
    {
      q: "Find the odd one out.",
      options: ["Apple", "Mango", "Carrot", "Banana"],
      answer: 2,
      why: "Carrot is a vegetable; the others are fruits."
    },
    {
      q: "If x + 7 = 19, what is x?",
      options: ["10", "11", "12", "13"],
      answer: 2,
      why: "x = 19 - 7 = 12."
    },
    {
      q: "Find the next number: 1, 4, 9, 16, ?",
      options: ["20", "25", "30", "36"],
      answer: 1,
      why: "These are consecutive squares."
    },
    {
      q: "What is 3/4 expressed as a percentage?",
      options: ["25%", "50%", "75%", "80%"],
      answer: 2,
      why: "3 / 4 × 100 = 75%."
    },
    {
      q: "Choose the antonym of 'Expand'.",
      options: ["Increase", "Contract", "Extend", "Grow"],
      answer: 1,
      why: "Contract means become smaller."
    }
  ];

  function renderAptitude() {
    $("aptitudeWorkspace").innerHTML = `
      <div class="card">
        <h2>Practice Test</h2>
        <p>10 questions covering quantitative, logical and verbal aptitude.</p>
        <div id="quizWorkspace" style="margin-top:18px">
          ${button("Start Test", "start-quiz")}
        </div>
      </div>
    `;
  }

  function startQuiz() {
    quizIndex = 0;
    quizScore = 0;
    quizActive = true;
    showQuizQuestion();
  }

  function showQuizQuestion() {
    const el = $("quizWorkspace");
    if (!el) return;

    if (quizIndex >= quiz.length) {
      quizActive = false;

      state.quizHistory.push({
        score: quizScore,
        total: quiz.length,
        date: new Date().toISOString()
      });

      save();

      el.innerHTML = `
        <h2>Test Completed</h2>
        <p>Score: ${quizScore} / ${quiz.length}</p>
        <p>Accuracy: ${Math.round(quizScore / quiz.length * 100)}%</p>
        <div class="form-actions">
          ${button("Try Again", "start-quiz")}
        </div>
      `;
      return;
    }

    const q = quiz[quizIndex];

    el.innerHTML = `
      <p>Question ${quizIndex + 1} of ${quiz.length}</p>
      <div class="progress-track">
        <div class="progress-fill"
          style="width:${quizIndex / quiz.length * 100}%"></div>
      </div>
      <h3 style="margin:16px 0">${escapeHTML(q.q)}</h3>
      <div class="item-list">
        ${q.options.map((option, i) =>
          button(
            `${String.fromCharCode(65 + i)}. ${escapeHTML(option)}`,
            "quiz-answer",
            true,
            `data-index="${i}"`
          )
        ).join("")}
      </div>
      <div id="quizFeedback"></div>
    `;
  }

  function answerQuiz(index) {
    if (!quizActive) return;

    const q = quiz[quizIndex];
    const correct = index === q.answer;

    if (correct) quizScore++;

    quizActive = false;

    document.querySelectorAll('[data-action="quiz-answer"]').forEach(
      (el) => { el.disabled = true; }
    );

    $("quizFeedback").innerHTML = `
      <div class="result-panel">
        <strong>${correct ? "Correct!" : "Incorrect"}</strong>
        <p>Answer: ${escapeHTML(q.options[q.answer])}</p>
        <p>${escapeHTML(q.why)}</p>
      </div>
      <div class="form-actions">
        ${button(
          quizIndex === quiz.length - 1 ? "View Results" : "Next Question",
          "next-quiz"
        )}
      </div>
    `;
  }

  // =====================================================
  // COMPANY PACKS
  // =====================================================

  const companies = {
    TCS: {
      focus: "Aptitude, programming fundamentals and communication.",
      topics: ["Quantitative aptitude", "Logical reasoning", "C / Java / Python", "DBMS", "HR interview"]
    },
    Infosys: {
      focus: "Problem solving, programming and reasoning.",
      topics: ["Logical reasoning", "Programming basics", "Arrays and strings", "Communication"]
    },
    Wipro: {
      focus: "Aptitude, verbal skills and technical fundamentals.",
      topics: ["Quantitative aptitude", "Verbal ability", "OOP", "Projects"]
    },
    Accenture: {
      focus: "Technical fundamentals, problem solving and communication.",
      topics: ["Reasoning", "Pseudocode", "Computer networks", "DBMS", "HR questions"]
    },
    Cognizant: {
      focus: "Programming, databases and interview preparation.",
      topics: ["SQL", "Programming", "Aptitude", "Project explanation"]
    }
  };

  function renderCompanies() {
    $("companyWorkspace").innerHTML = `
      <div class="tool-grid">
        ${Object.keys(companies).map((name) => `
          <article class="card tool-card">
            <h2>${name}</h2>
            <p>${escapeHTML(companies[name].focus)}</p>
            ${button("Open Pack", "open-company", true, `data-company="${name}"`)}
          </article>
        `).join("")}
      </div>
      <div id="companyDetail"></div>
    `;
  }

  function openCompany(name) {
    const pack = companies[name];
    if (!pack) return;

    $("companyDetail").innerHTML = `
      <div class="card" style="margin-top:20px">
        <h2>${escapeHTML(name)} Preparation Pack</h2>
        <p>${escapeHTML(pack.focus)}</p>
        <ul class="feature-list">
          ${pack.topics.map((t) => `<li>${escapeHTML(t)}</li>`).join("")}
        </ul>
        <p>Suggested study topics. Actual hiring rounds may vary.</p>
        <div class="form-actions">
          ${button("Add Topics to Planner", "company-to-planner", false, `data-company="${name}"`)}
        </div>
      </div>
    `;
  }

  // =====================================================
  // PREPARATION PLANNER
  // =====================================================

  function renderPlanner() {
    $("plannerWorkspace").innerHTML = `
      <div class="card">
        <h2>Add Preparation Task</h2>
        <div class="form-grid" style="margin-top:16px">
          ${field("Task", "taskName", "Revise SQL joins")}
          ${field("Target Date", "taskDate", "", "", "date")}
        </div>
        <div class="form-actions">
          ${button("Add Task", "add-task")}
          ${button("Add Starter Plan", "starter-plan", true)}
        </div>
      </div>

      <div class="card" style="margin-top:20px">
        <h2>Preparation Tasks</h2>
        <p>${state.tasks.filter((t) => t.done).length} of ${state.tasks.length} completed</p>
        <div class="progress-track">
          <div class="progress-fill" style="width:${
            state.tasks.length
              ? Math.round(state.tasks.filter((t) => t.done).length / state.tasks.length * 100)
              : 0
          }%"></div>
        </div>
        <div class="item-list">
          ${state.tasks.length
            ? state.tasks.map((t) => `
              <div class="item-row">
                <label style="display:flex;align-items:center;gap:10px">
                  <input type="checkbox"
                    data-task="${escapeHTML(t.id)}"
                    ${t.done ? "checked" : ""}
                    style="width:auto">
                  <span style="${t.done ? "text-decoration:line-through" : ""}">
                    ${escapeHTML(t.name)}
                  </span>
                </label>
                <div>
                  <small>${escapeHTML(t.date || "")}</small>
                  ${button("Delete", "delete-task", true, `data-id="${escapeHTML(t.id)}"`)}
                </div>
              </div>
            `).join("")
            : "<p>No tasks yet.</p>"}
        </div>
      </div>
    `;
  }

  function addTask(name, date = "") {
    state.tasks.push({
      id: uid(),
      name,
      date,
      done: false
    });
  }

  // =====================================================
  // BUTTON ACTIONS
  // =====================================================

  const actions = {
    "save-resume": saveResume,

    "new-resume": () => {
      editingResume = null;
      resumeDraft = {};
      renderResume();
      toast("New resume created.");
    },

    "edit-resume": (el) => {
      const r = state.resumes.find((x) => x.id === el.dataset.id);
      if (!r) return;
      editingResume = r.id;
      resumeDraft = { ...r };
      renderResume();
      window.scrollTo({ top: 0 });
    },

    "delete-resume": (el) => {
      if (!confirm("Delete this saved resume?")) return;
      state.resumes = state.resumes.filter((r) => r.id !== el.dataset.id);
      if (editingResume === el.dataset.id) {
        editingResume = null;
      }
      save();
      renderVersions();
      toast("Resume deleted.");
    },

    "print-resume": () => {
      updateResumePreview();
      window.print();
    },

    "analyze-match": analyzeMatch,
    "generate-cover": generateCover,
    "copy-cover": () => copyText($("coverResult").textContent),

    "save-application": saveApplication,

    "clear-application": () => {
      editingApplication = null;
      renderApplications();
    },

    "edit-application": (el) => {
      editingApplication = el.dataset.id;
      renderApplications();
      window.scrollTo({ top: 0 });
    },

    "delete-application": (el) => {
      if (!confirm("Delete this application?")) return;
      state.applications = state.applications.filter(
        (a) => a.id !== el.dataset.id
      );
      if (editingApplication === el.dataset.id) {
        editingApplication = null;
      }
      save();
      renderApplications();
      toast("Application deleted.");
    },

    "load-interview": loadInterview,

    "select-question": (el) => {
      selectedQuestion = el.dataset.question;
      $("interviewAnswerArea").hidden = false;
      $("iAnswer").value = "";
      $("interviewResult").textContent =
        "Selected question: " + selectedQuestion;
      $("iAnswer").focus();
    },

    "review-interview": reviewInterview,
    "start-quiz": startQuiz,

    "quiz-answer": (el) => {
      answerQuiz(Number(el.dataset.index));
    },

    "next-quiz": () => {
      quizIndex++;
      quizActive = true;
      showQuizQuestion();
    },

    "open-company": (el) => {
      openCompany(el.dataset.company);
    },

    "company-to-planner": (el) => {
      const pack = companies[el.dataset.company];
      if (!pack) return;

      pack.topics.forEach((topic) => {
        addTask(`${el.dataset.company}: ${topic}`);
      });

      save();
      toast("Topics added to planner.");
      navigate("planner");
    },

    "add-task": () => {
      const name = value("taskName");
      if (!name) {
        toast("Enter a task.");
        return;
      }

      addTask(name, value("taskDate"));
      save();
      renderPlanner();
      toast("Task added.");
    },

    "delete-task": (el) => {
      state.tasks = state.tasks.filter(
        (t) => t.id !== el.dataset.id
      );
      save();
      renderPlanner();
      toast("Task deleted.");
    },

    "starter-plan": () => {
      [
        "Update resume",
        "Practice 10 aptitude questions",
        "Revise DBMS fundamentals",
        "Practice HR interview answers",
        "Revise programming fundamentals"
      ].forEach((name) => addTask(name));

      save();
      renderPlanner();
      toast("Starter plan added.");
    }
  };

  // =====================================================
  // GLOBAL EVENT HANDLERS
  // =====================================================

  function initialize() {
    document.addEventListener("click", (event) => {
      const el = event.target.closest("button, [data-page], [data-action]");

      if (!el) return;

      if (el.id === "menuToggle") {
        event.preventDefault();
        toggleMenu();
        return;
      }

      if (el.dataset.page) {
        event.preventDefault();
        navigate(el.dataset.page);
        return;
      }

      if (el.dataset.action && actions[el.dataset.action]) {
        event.preventDefault();
        actions[el.dataset.action](el);
      }
    });

    $("sidebarOverlay")?.addEventListener("click", closeMenu);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("input", (event) => {
      if (
        currentPage === "resume" &&
        event.target.id?.startsWith("r") &&
        event.target.closest("#resumeWorkspace")
      ) {
        updateResumePreview();
      }
    });

    document.addEventListener("change", (event) => {
      const el = event.target;

      if (el.dataset.task) {
        const task = state.tasks.find(
          (t) => t.id === el.dataset.task
        );

        if (task) {
          task.done = el.checked;
          save();
          renderPlanner();
        }
      }

      if (el.id === "iCategory") {
        loadInterview();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 800) closeMenu();
    });

    navigate("dashboard");
    updateStats();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
