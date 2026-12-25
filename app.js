
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const all = (selector) => [...document.querySelectorAll(selector)];

  const STORAGE = "placement-studio-v4";

  const titles = {
    dashboard: "Dashboard",
    resume: "Resume Studio",
    "job-match": "Job Match Engine",
    "cover-letter": "Cover Letter",
    applications: "Applications",
    interview: "Mock Interview",
    aptitude: "Aptitude Tests",
    "company-packs": "Company Packs",
    planner: "Preparation Planner",
    plans: "Plans & Pricing",
    creator: "About Creator"
  };

  const defaults = {
    resume: {},
    versions: [],
    applications: [],
    tasks: [],
    interviewHistory: [],
    testHistory: []
  };

  function load() {
    try {
      return {
        ...defaults,
        ...JSON.parse(localStorage.getItem(STORAGE) || "{}")
      };
    } catch {
      return { ...defaults };
    }
  }

  let db = load();
  let currentPage = "dashboard";
  let toastTimer;

  function save() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(db));
      stats();
      return true;
    } catch {
      toast("Unable to save browser data.");
      return false;
    }
  }

  function esc(value = "") {
    return String(value).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  function uid() {
    return Date.now().toString(36) +
      Math.random().toString(36).slice(2, 8);
  }

  function toast(message) {
    const el = $("toast");
    if (!el) return;

    el.textContent = message;
    el.hidden = false;

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  function closeSidebar() {
    $("sidebar").classList.remove("open");
    $("sidebarOverlay").classList.remove("open");
  }

  function showPage(page, updateHash = true) {
    if (!titles[page] || !$(page)) page = "dashboard";

    currentPage = page;

    all(".page").forEach((el) => {
      el.hidden = el.id !== page;
    });

    all(".nav-link[data-page]").forEach((el) => {
      el.classList.toggle("active", el.dataset.page === page);
    });

    $("pageTitle").textContent = titles[page];

    closeSidebar();

    if (updateHash && location.hash !== "#" + page) {
      history.replaceState(null, "", "#" + page);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (page === "resume") renderVersions();
    if (page === "applications") renderApplications();
    if (page === "planner") renderTasks();
    stats();
  }

  function stats() {
    $("statApplications").textContent = db.applications.length;
    $("statResumes").textContent = db.versions.length;
    $("statTasks").textContent =
      db.tasks.filter((t) => t.done).length;
  }

  function field(label, id, value = "", type = "text", extra = "") {
    return `
      <div class="form-field">
        <label for="${id}">${label}</label>
        <input id="${id}" type="${type}"
          value="${esc(value)}" ${extra}>
      </div>`;
  }

  function area(label, id, value = "", placeholder = "") {
    return `
      <div class="form-field full-width">
        <label for="${id}">${label}</label>
        <textarea id="${id}"
          placeholder="${esc(placeholder)}">${esc(value)}</textarea>
      </div>`;
  }

  function value(id) {
    return $(id)?.value.trim() || "";
  }

  async function copyText(text) {
    if (!text) {
      toast("Nothing to copy yet.");
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      toast("Copied to clipboard.");
    } catch {
      const temp = document.createElement("textarea");
      temp.value = text;
      document.body.appendChild(temp);
      temp.select();

      const copied = document.execCommand("copy");
      temp.remove();

      toast(copied ? "Copied." : "Copy unavailable.");
    }
  }

  /* =========================
     RESUME STUDIO
  ========================= */

  const resumeFields = [
    ["name", "Full name"],
    ["role", "Target job role"],
    ["email", "Email"],
    ["phone", "Phone"],
    ["location", "Location"],
    ["links", "LinkedIn / GitHub"]
  ];

  function readResume() {
    const r = {};

    resumeFields.forEach(([key]) => {
      r[key] = value("r-" + key);
    });

    ["summary", "education", "skills", "projects", "experience"]
      .forEach((key) => {
        r[key] = value("r-" + key);
      });

    return r;
  }

  function initResume() {
    const r = db.resume;

    $("resumeWorkspace").innerHTML = `
      <div class="split-layout">
        <div class="card resume-editor">
          <h2>Resume Editor</h2>
          <p>Changes appear in the live preview.</p>

          <div class="form-grid" style="margin-top:18px">
            ${resumeFields.map(([key, label]) =>
              field(label, "r-" + key, r[key] || "")
            ).join("")}

            ${area("Professional Summary", "r-summary",
              r.summary, "Write a short introduction")}

            ${area("Education", "r-education",
              r.education, "Degree, college, year")}

            ${area("Skills", "r-skills",
              r.skills, "Python, SQL, HTML...")}

            ${area("Projects", "r-projects",
              r.projects, "Project name and achievements")}

            ${area("Experience", "r-experience",
              r.experience, "Internships or work experience")}
          </div>

          <div class="form-actions">
            <button class="btn" id="saveResume">
              Save Version
            </button>
            <button class="btn btn-secondary" id="printResume">
              Print / PDF
            </button>
          </div>
        </div>

        <div>
          <div class="resume-paper" id="resumePaper"></div>
          <div class="card" style="margin-top:18px">
            <h3>Saved Versions</h3>
            <div class="item-list" id="versionList"></div>
          </div>
        </div>
      </div>`;

    $("resumeWorkspace").addEventListener("input", () => {
      db.resume = readResume();
      renderResume();
      save();
    });

    $("saveResume").onclick = () => {
      const r = readResume();

      if (!r.name) {
        toast("Enter your name first.");
        return;
      }

      db.resume = r;
      db.versions.unshift({
        id: uid(),
        title: r.role || "General Resume",
        date: new Date().toLocaleDateString(),
        data: { ...r }
      });

      save();
      renderVersions();
      toast("Resume version saved.");
    };

    $("printResume").onclick = () => {
      db.resume = readResume();
      save();
      renderResume();
      window.print();
    };

    renderResume();
    renderVersions();
  }

  function renderResume() {
    const r = readResume();

    const sections = [
      ["Professional Summary", r.summary],
      ["Education", r.education],
      ["Skills", r.skills],
      ["Projects", r.projects],
      ["Experience", r.experience]
    ];

    $("resumePaper").innerHTML = `
      <h2>${esc(r.name || "Your Name")}</h2>
      <p>${esc(r.role || "Target Role")}</p>
      <p style="font-size:12px;margin-top:8px">
        ${[r.email, r.phone, r.location, r.links]
          .filter(Boolean).map(esc).join(" | ")}
      </p>
      ${sections.filter(([, content]) => content).map(
        ([heading, content]) => `
          <h3>${heading}</h3>
          <p style="white-space:pre-wrap">${esc(content)}</p>
        `
      ).join("")}`;
  }

  function renderVersions() {
    const list = $("versionList");
    if (!list) return;

    list.innerHTML = db.versions.length
      ? db.versions.map((v) => `
        <div class="item-row">
          <div>
            <strong>${esc(v.title)}</strong><br>
            <small>${esc(v.date)}</small>
          </div>
          <div class="actions">
            <button class="btn btn-small"
              data-restore="${v.id}">Restore</button>
            <button class="btn btn-small btn-danger"
              data-delete-version="${v.id}">Delete</button>
          </div>
        </div>`).join("")
      : "<p>No saved versions yet.</p>";

    list.querySelectorAll("[data-restore]").forEach((b) => {
      b.onclick = () => {
        const v = db.versions.find(
          (item) => item.id === b.dataset.restore
        );

        if (!v) return;

        if (!confirm("Replace the current editor with this version?")) {
          return;
        }

        db.resume = { ...v.data };
        save();
        initResume();
        toast("Version restored.");
      };
    });

    list.querySelectorAll("[data-delete-version]").forEach((b) => {
      b.onclick = () => {
        if (!confirm("Delete this saved version?")) return;

        db.versions = db.versions.filter(
          (v) => v.id !== b.dataset.deleteVersion
        );

        save();
        renderVersions();
      };
    });
  }

  /* =========================
     JOB MATCH ENGINE
  ========================= */

  const skills = [
    "python", "java", "javascript", "typescript", "c++",
    "c#", "sql", "html", "css", "react", "angular",
    "node.js", "git", "github", "docker", "kubernetes",
    "aws", "azure", "linux", "mongodb", "postgresql",
    "mysql", "redis", "django", "flask", "spring",
    "rest api", "apis", "machine learning", "deep learning",
    "data analysis", "pandas", "numpy", "tensorflow",
    "pytorch", "power bi", "excel", "tableau",
    "data structures", "algorithms", "dbms",
    "operating systems", "computer networks",
    "oop", "agile", "testing", "communication",
    "leadership", "problem solving", "figma",
    "system design", "cloud computing", "devops"
  ];

  function hasSkill(text, skill) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(
      "(^|[^a-z0-9])" + escaped + "(?=$|[^a-z0-9])",
      "i"
    ).test(text);
  }

  function initMatch() {
    $("matchWorkspace").innerHTML = `
      <div class="card">
        <div class="form-grid">
          ${area("Resume Text", "matchResume", "",
            "Paste your resume here")}
          ${area("Job Description", "matchJob", "",
            "Paste the job requirements here")}
        </div>
        <div class="form-actions">
          <button class="btn btn-secondary" id="useResume">
            Use Current Resume
          </button>
          <button class="btn" id="analyzeMatch">
            Analyze Match
          </button>
        </div>
        <div id="matchResult" hidden class="result-panel"></div>
      </div>`;

    $("useResume").onclick = () => {
      $("matchResume").value =
        Object.values(db.resume).filter(Boolean).join("\n");
      toast("Current resume loaded.");
    };

    $("analyzeMatch").onclick = () => {
      const resume = value("matchResume");
      const job = value("matchJob");

      if (!resume || !job) {
        toast("Enter both resume and job description.");
        return;
      }

      const required = skills.filter((s) => hasSkill(job, s));
      const matched = required.filter((s) => hasSkill(resume, s));
      const missing = required.filter((s) => !hasSkill(resume, s));

      const score = required.length
        ? Math.round(matched.length / required.length * 100)
        : 0;

      const result = $("matchResult");
      result.hidden = false;

      if (!required.length) {
        result.textContent =
          "No recognized skills found. Add a more detailed job description.";
        return;
      }

      result.innerHTML = `
        <h2>${score}% Keyword Match</h2>
        <p>${matched.length} of ${required.length}
          recognized job skills found.</p>
        <div class="progress-track">
          <div class="progress-fill" style="width:${score}%"></div>
        </div>
        <h3 style="margin-top:18px">Matched Skills</h3>
        ${matched.length
          ? matched.map((s) => `<span class="chip">${esc(s)}</span>`).join("")
          : "<p>No matching skills found.</p>"}
        <h3 style="margin-top:18px">Missing Keywords</h3>
        ${missing.length
          ? missing.map((s) => `<span class="chip">${esc(s)}</span>`).join("")
          : "<p>No missing recognized keywords.</p>"}
        <p style="margin-top:16px">
          Add relevant skills only if you genuinely possess them.
          This is a keyword estimate, not an employer's ATS score.
        </p>`;
    };
  }

  /* =========================
     COVER LETTER
  ========================= */

  function initCover() {
    $("coverWorkspace").innerHTML = `
      <div class="card">
        <form id="coverForm">
          <div class="form-grid">
            ${field("Your Name", "c-name", db.resume.name, "text", "required")}
            ${field("Company", "c-company", "", "text", "required")}
            ${field("Job Role", "c-role", db.resume.role, "text", "required")}
            ${field("Hiring Manager (optional)", "c-manager")}
            ${area("Relevant Skills", "c-skills", db.resume.skills)}
            ${area("Relevant Project or Experience", "c-project",
              db.resume.projects)}
          </div>
          <div class="form-actions">
            <button class="btn" type="submit">Generate Letter</button>
          </div>
        </form>
        <div id="coverResult" class="result-panel" hidden></div>
        <div class="form-actions">
          <button class="btn btn-secondary" id="copyCover" hidden>
            Copy Letter
          </button>
        </div>
      </div>`;

    $("coverForm").onsubmit = (e) => {
      e.preventDefault();

      const name = value("c-name");
      const company = value("c-company");
      const role = value("c-role");
      const manager = value("c-manager") || "Hiring Manager";
      const skill = value("c-skills");
      const project = value("c-project");

      const letter = [
        `Dear ${manager},`,
        `I am writing to express my interest in the ${role} position at ${company}. I would welcome the opportunity to contribute to your team and develop my professional skills.`,
        skill
          ? `My relevant skills include ${skill}. I believe these skills align with the requirements of this role.`
          : "I am eager to apply my knowledge and learn from your team.",
        project
          ? `My relevant project and experience include the following: ${project}`
          : "",
        `Thank you for considering my application. I would appreciate the opportunity to discuss my suitability for the position.`,
        `Kind regards,\n${name}`
      ].filter(Boolean).join("\n\n");

      $("coverResult").textContent = letter;
      $("coverResult").hidden = false;
      $("copyCover").hidden = false;
    };

    $("copyCover").onclick = () =>
      copyText($("coverResult").textContent);
  }

  /* =========================
     APPLICATION TRACKER
  ========================= */

  function initApplications() {
    $("applicationWorkspace").innerHTML = `
      <div class="card">
        <h2>Add Application</h2>
        <form id="applicationForm">
          <div class="form-grid" style="margin-top:16px">
            ${field("Company", "a-company", "", "text", "required")}
            ${field("Job Role", "a-role", "", "text", "required")}
            ${field("Deadline", "a-deadline", "", "date")}
            <div class="form-field">
              <label for="a-status">Status</label>
              <select id="a-status">
                ${["Saved", "Applied", "Assessment",
                  "Interview", "Offer", "Rejected"]
                  .map((s) => `<option>${s}</option>`).join("")}
              </select>
            </div>
            ${area("Notes / Job Link", "a-notes")}
          </div>
          <div class="form-actions">
            <button class="btn" type="submit">Add Application</button>
          </div>
        </form>
      </div>
      <div class="section-heading"><h2>Applications</h2></div>
      <div class="item-list" id="applicationList"></div>`;

    $("applicationForm").onsubmit = (e) => {
      e.preventDefault();

      db.applications.unshift({
        id: uid(),
        company: value("a-company"),
        role: value("a-role"),
        deadline: value("a-deadline"),
        status: value("a-status"),
        notes: value("a-notes")
      });

      save();
      $("applicationForm").reset();
      renderApplications();
      toast("Application added.");
    };

    renderApplications();
  }

  function renderApplications() {
    const list = $("applicationList");
    if (!list) return;

    list.innerHTML = db.applications.length
      ? db.applications.map((a) => `
        <div class="card">
          <h3>${esc(a.company)}</h3>
          <p>${esc(a.role)}</p>
          <p>Deadline: ${esc(a.deadline || "Not set")}</p>
          <p style="white-space:pre-wrap">${esc(a.notes)}</p>
          <div class="form-actions">
            <select data-status="${a.id}" style="width:auto">
              ${["Saved", "Applied", "Assessment",
                "Interview", "Offer", "Rejected"].map((s) =>
                `<option ${s === a.status ? "selected" : ""}>${s}</option>`
              ).join("")}
            </select>
            <button class="btn btn-danger btn-small"
              data-delete-app="${a.id}">Delete</button>
          </div>
        </div>`).join("")
      : "<p>No applications added yet.</p>";

    list.querySelectorAll("[data-status]").forEach((el) => {
      el.onchange = () => {
        const a = db.applications.find(
          (x) => x.id === el.dataset.status
        );
        if (a) a.status = el.value;
        save();
      };
    });

    list.querySelectorAll("[data-delete-app]").forEach((el) => {
      el.onclick = () => {
        if (!confirm("Delete this application?")) return;

        db.applications = db.applications.filter(
          (x) => x.id !== el.dataset.deleteApp
        );
        save();
        renderApplications();
      };
    });
  }

  /* =========================
     PREPARATION PLANNER
  ========================= */

  function initPlanner() {
    $("plannerWorkspace").innerHTML = `
      <div class="card">
        <h2>Add Preparation Task</h2>
        <form id="taskForm">
          <div class="form-grid" style="margin-top:16px">
            ${field("Task", "task-name", "", "text", "required")}
            ${field("Target Date", "task-date", "", "date")}
          </div>
          <div class="form-actions">
            <button class="btn" type="submit">Add Task</button>
            <button class="btn btn-secondary" type="button"
              id="starterTasks">Add Starter Plan</button>
          </div>
        </form>
      </div>
      <div class="section-heading"><h2>Preparation Progress</h2></div>
      <div id="taskProgress"></div>
      <div id="taskList" class="item-list"></div>`;

    $("taskForm").onsubmit = (e) => {
      e.preventDefault();

      db.tasks.push({
        id: uid(),
        name: value("task-name"),
        date: value("task-date"),
        done: false
      });

      save();
      $("taskForm").reset();
      renderTasks();
    };

    $("starterTasks").onclick = () => {
      const tasks = [
        "Update resume",
        "Practice quantitative aptitude",
        "Revise DBMS fundamentals",
        "Practice coding questions",
        "Prepare HR interview answers",
        "Apply to suitable companies"
      ];

      tasks.forEach((name) => {
        if (!db.tasks.some((t) => t.name === name)) {
          db.tasks.push({ id: uid(), name, date: "", done: false });
        }
      });

      save();
      renderTasks();
      toast("Starter plan added.");
    };

    renderTasks();
  }

  function renderTasks() {
    const list = $("taskList");
    if (!list) return;

    const done = db.tasks.filter((t) => t.done).length;
    const percent = db.tasks.length
      ? Math.round(done / db.tasks.length * 100)
      : 0;

    $("taskProgress").innerHTML = `
      <p>${done} of ${db.tasks.length} tasks completed · ${percent}%</p>
      <div class="progress-track">
        <div class="progress-fill" style="width:${percent}%"></div>
      </div>`;

    list.innerHTML = db.tasks.length
      ? db.tasks.map((t) => `
        <div class="item-row">
          <label style="display:flex;align-items:center;gap:10px">
            <input type="checkbox" style="width:auto"
              data-task="${t.id}" ${t.done ? "checked" : ""}>
            <span style="${t.done ? "text-decoration:line-through" : ""}">
              ${esc(t.name)}
            </span>
          </label>
          <small>${esc(t.date)}</small>
          <button class="btn btn-small btn-danger"
            data-delete-task="${t.id}">Delete</button>
        </div>`).join("")
      : "<p>No tasks yet. Add one or use the starter plan.</p>";

    list.querySelectorAll("[data-task]").forEach((el) => {
      el.onchange = () => {
        const t = db.tasks.find((x) => x.id === el.dataset.task);
        if (t) t.done = el.checked;
        save();
        renderTasks();
      };
    });

    list.querySelectorAll("[data-delete-task]").forEach((el) => {
      el.onclick = () => {
        db.tasks = db.tasks.filter(
          (x) => x.id !== el.dataset.deleteTask
        );
        save();
        renderTasks();
      };
    });
  }

  /* =========================
     MOCK INTERVIEW
  ========================= */

  const interviewBank = {
    HR: [
      ["Tell me about yourself.", ["education", "skills", "project"]],
      ["Why should we hire you?", ["skills", "team", "contribute"]],
      ["Describe a challenge you overcame.", ["challenge", "action", "result"]],
      ["What is your greatest strength?", ["strength", "example", "team"]],
      ["Why are you interested in this role?", ["role", "skills", "growth"]]
    ],
    Python: [
      ["What is a Python list?", ["ordered", "mutable", "elements"]],
      ["Explain a dictionary.", ["key", "value"]],
      ["What is a function?", ["def", "reusable", "return"]],
      ["What is exception handling?", ["try", "except", "error"]],
      ["Explain a Python tuple.", ["ordered", "immutable"]]
    ],
    DBMS: [
      ["What is a primary key?", ["unique", "null", "record"]],
      ["Explain normalization.", ["redundancy", "table", "dependency"]],
      ["What is a foreign key?", ["reference", "table", "key"]],
      ["Explain SQL joins.", ["combine", "table", "condition"]],
      ["What is a transaction?", ["operations", "commit", "rollback"]]
    ],
    OOP: [
      ["Explain encapsulation.", ["data", "access", "class"]],
      ["What is inheritance?", ["class", "parent", "child"]],
      ["Explain polymorphism.", ["behavior", "method", "different"]],
      ["What is abstraction?", ["details", "interface", "essential"]],
      ["What is a class?", ["object", "blueprint"]]
    ]
  };

  let interviewSession = null;

  function initInterview() {
    $("interviewWorkspace").innerHTML = `
      <div class="card">
        <h2>Interview Practice</h2>
        <div class="form-field" style="margin-top:16px">
          <label for="interviewTopic">Interview Category</label>
          <select id="interviewTopic">
            ${Object.keys(interviewBank).map(
              (s) => `<option>${s}</option>`
            ).join("")}
          </select>
        </div>
        <div class="form-actions">
          <button class="btn" id="startInterview">Start Session</button>
        </div>
        <div id="interviewSession"></div>
      </div>
      <div class="section-heading"><h2>Previous Sessions</h2></div>
      <div class="item-list" id="interviewHistory"></div>`;

    $("startInterview").onclick = () => {
      const topic = value("interviewTopic");

      interviewSession = {
        topic,
        questions: [...interviewBank[topic]],
        index: 0,
        scores: []
      };

      renderInterview();
    };

    renderInterviewHistory();
  }

  function renderInterview() {
    const s = interviewSession;
    const el = $("interviewSession");

    if (!s) return;

    if (s.index >= s.questions.length) {
      const score = Math.round(
        s.scores.reduce((a, b) => a + b, 0) / s.scores.length
      );

      db.interviewHistory.unshift({
        topic: s.topic,
        score,
        date: new Date().toLocaleDateString()
      });

      save();
      renderInterviewHistory();

      el.innerHTML = `
        <div class="result-panel">
          <h2>Session Complete</h2>
          <p>Concept coverage: ${score}%</p>
          <p>This checks expected keywords, not the full quality of your answer.</p>
        </div>`;

      interviewSession = null;
      return;
    }

    const [question, concepts] = s.questions[s.index];

    el.innerHTML = `
      <div class="result-panel">
        <small>Question ${s.index + 1} of ${s.questions.length}</small>
        <h3 style="margin:10px 0">${esc(question)}</h3>
        <textarea id="interviewAnswer"
          placeholder="Write your answer here..."></textarea>
        <div class="form-actions">
          <button class="btn" id="checkInterview">Review Answer</button>
        </div>
        <div id="interviewFeedback"></div>
      </div>`;

    $("checkInterview").onclick = () => {
      const answer = value("interviewAnswer").toLowerCase();

      if (!answer) {
        toast("Write an answer first.");
        return;
      }

      const matched = concepts.filter((c) => answer.includes(c));
      const missing = concepts.filter((c) => !answer.includes(c));
      const score = Math.round(matched.length / concepts.length * 100);

      s.scores.push(score);

      $("interviewFeedback").innerHTML = `
        <h3 style="margin-top:16px">Concept coverage: ${score}%</h3>
        <p>Expected concepts: ${concepts.map(esc).join(", ")}</p>
        <p>Not detected: ${missing.map(esc).join(", ") || "None"}</p>
        <div class="form-actions">
          <button class="btn" id="nextInterview">Continue</button>
        </div>`;

      $("checkInterview").disabled = true;
      $("interviewAnswer").disabled = true;

      $("nextInterview").onclick = () => {
        s.index++;
        renderInterview();
      };
    };
  }

  function renderInterviewHistory() {
    $("interviewHistory").innerHTML = db.interviewHistory.length
      ? db.interviewHistory.map((s) => `
        <div class="item-row">
          <strong>${esc(s.topic)}</strong>
          <span>${s.score}% concept coverage</span>
          <small>${esc(s.date)}</small>
        </div>`).join("")
      : "<p>No completed sessions yet.</p>";
  }

  /* =========================
     APTITUDE TESTS
  ========================= */

  const aptitudeBank = {
    Quantitative: [
      ["What is 20% of 250?", ["25", "50", "75", "100"], 1,
        "250 × 20 / 100 = 50."],
      ["A train travels 120 km in 2 hours. Speed?", ["40", "50", "60", "80"], 2,
        "Speed = distance / time = 60 km/h."],
      ["Average of 10, 20 and 30?", ["15", "20", "25", "30"], 1,
        "(10 + 20 + 30) / 3 = 20."],
      ["Simple interest on 1000 at 10% for 2 years?", ["100", "150", "200", "250"], 2,
        "SI = P × R × T / 100 = 200."],
      ["If 3x = 27, x equals?", ["6", "8", "9", "12"], 2,
        "Divide 27 by 3."]
    ],
    Logical: [
      ["Next number: 2, 4, 8, 16, ?", ["20", "24", "30", "32"], 3,
        "Each number is doubled."],
      ["Odd one out?", ["Apple", "Mango", "Carrot", "Banana"], 2,
        "Carrot is a vegetable."],
      ["Next letter: A, C, E, G, ?", ["H", "I", "J", "K"], 1,
        "Move forward by two letters."],
      ["If today is Monday, what is the day after tomorrow?",
        ["Tuesday", "Wednesday", "Thursday", "Friday"], 1,
        "Two days after Monday is Wednesday."],
      ["Next number: 1, 4, 9, 16, ?", ["20", "24", "25", "36"], 2,
        "These are consecutive square numbers."]
    ],
    Verbal: [
      ["Choose the synonym of rapid.", ["Slow", "Fast", "Late", "Weak"], 1,
        "Rapid means fast."],
      ["Choose the opposite of scarce.", ["Rare", "Few", "Abundant", "Small"], 2,
        "Abundant means plentiful."],
      ["Choose the correct sentence.",
        ["She go to college.", "She goes to college.",
          "She going college.", "She gone college."], 1,
        "Use goes with she."],
      ["Choose the correct spelling.",
        ["Succesful", "Successfull", "Successful", "Sucessful"], 2,
        "Successful is the correct spelling."],
      ["He is interested ___ music.", ["on", "at", "in", "for"], 2,
        "The correct phrase is interested in."]
    ]
  };

  let test = null;

  function initAptitude() {
    $("aptitudeWorkspace").innerHTML = `
      <div class="card">
        <h2>Practice Tests</h2>
        <div class="form-field" style="margin-top:16px">
          <label for="testTopic">Category</label>
          <select id="testTopic">
            ${Object.keys(aptitudeBank).map(
              (s) => `<option>${s}</option>`
            ).join("")}
          </select>
        </div>
        <div class="form-actions">
          <button class="btn" id="startTest">Start Test</button>
        </div>
        <div id="testSession"></div>
      </div>
      <div class="section-heading"><h2>Test History</h2></div>
      <div id="testHistory" class="item-list"></div>`;

    $("startTest").onclick = () => {
      const topic = value("testTopic");

      test = {
        topic,
        questions: [...aptitudeBank[topic]],
        index: 0,
        correct: 0
      };

      renderTest();
    };

    renderTestHistory();
  }

  function renderTest() {
    const el = $("testSession");
    const s = test;

    if (!s) return;

    if (s.index >= s.questions.length) {
      const percent = Math.round(
        s.correct / s.questions.length * 100
      );

      db.testHistory.unshift({
        topic: s.topic,
        score: percent,
        date: new Date().toLocaleDateString()
      });

      save();
      renderTestHistory();

      el.innerHTML = `
        <div class="result-panel">
          <h2>Test Complete</h2>
          <p>Score: ${s.correct}/${s.questions.length}</p>
          <h3>${percent}% Accuracy</h3>
        </div>`;

      test = null;
      return;
    }

    const [question, options, correct, explanation] =
      s.questions[s.index];

    el.innerHTML = `
      <div class="result-panel">
        <small>Question ${s.index + 1} of ${s.questions.length}</small>
        <h3 style="margin:10px 0">${esc(question)}</h3>
        <div class="item-list">
          ${options.map((o, i) => `
            <button class="btn btn-secondary"
              data-answer="${i}">${esc(o)}</button>
          `).join("")}
        </div>
        <div id="testFeedback"></div>
      </div>`;

    el.querySelectorAll("[data-answer]").forEach((b) => {
      b.onclick = () => {
        const right = Number(b.dataset.answer) === correct;
        if (right) s.correct++;

        el.querySelectorAll("[data-answer]").forEach(
          (x) => { x.disabled = true; }
        );

        $("testFeedback").innerHTML = `
          <h3 style="margin-top:16px">${right ? "Correct!" : "Incorrect"}</h3>
          <p>Answer: ${esc(options[correct])}</p>
          <p>${esc(explanation)}</p>
          <div class="form-actions">
            <button class="btn" id="nextTest">Continue</button>
          </div>`;

        $("nextTest").onclick = () => {
          s.index++;
          renderTest();
        };
      };
    });
  }

  function renderTestHistory() {
    $("testHistory").innerHTML = db.testHistory.length
      ? db.testHistory.map((t) => `
        <div class="item-row">
          <strong>${esc(t.topic)}</strong>
          <span>${t.score}%</span>
          <small>${esc(t.date)}</small>
        </div>`).join("")
      : "<p>No completed tests yet.</p>";
  }

  /* =========================
     COMPANY PACKS
  ========================= */

  const packs = {
    TCS: ["Quantitative aptitude", "Logical reasoning",
      "Programming fundamentals", "HR preparation"],
    Infosys: ["Quantitative aptitude", "Verbal ability",
      "Problem solving", "Technical fundamentals"],
    Wipro: ["Logical reasoning", "Programming",
      "Communication", "HR preparation"],
    Accenture: ["Cognitive practice", "Technical fundamentals",
      "Communication", "Behavioral interviews"],
    Cognizant: ["Quantitative aptitude", "DBMS",
      "Programming", "HR preparation"],
    Capgemini: ["Logical reasoning", "Pseudocode",
      "OOP", "Communication"],
    Deloitte: ["Analytical reasoning", "Business awareness",
      "Communication", "Behavioral interviews"],
    Amazon: ["Data structures", "Algorithms",
      "System fundamentals", "Behavioral interviews"]
  };

  function initPacks() {
    $("companyWorkspace").innerHTML = `
      <div class="card">
        <h2>Company Preparation</h2>
        <div class="form-field" style="margin-top:16px">
          <label for="packCompany">Select Company</label>
          <select id="packCompany">
            ${Object.keys(packs).map(
              (s) => `<option>${s}</option>`
            ).join("")}
          </select>
        </div>
        <div id="packContent"></div>
      </div>`;

    $("packCompany").onchange = renderPack;
    renderPack();
  }

  function renderPack() {
    const company = value("packCompany");
    const el = $("packContent");

    el.innerHTML = `
      <div class="result-panel">
        <h3>${esc(company)} Preparation Checklist</h3>
        <p>Suggested practice topics. Actual hiring rounds may vary.</p>
        <div class="item-list">
          ${packs[company].map((topic, i) => {
            const name = company + " — " + topic;
            const exists = db.tasks.some((t) => t.name === name);
            return `
              <div class="item-row">
                <strong>${esc(topic)}</strong>
                <button class="btn btn-small btn-secondary"
                  data-pack-task="${i}" ${exists ? "disabled" : ""}>
                  ${exists ? "Added" : "Add to Planner"}
                </button>
              </div>`;
          }).join("")}
        </div>
        <div class="form-actions">
          <button class="btn" data-page="planner">Open Planner</button>
          <button class="btn btn-secondary" data-page="aptitude">
            Practice Aptitude
          </button>
          <button class="btn btn-secondary" data-page="interview">
            Practice Interview
          </button>
        </div>
      </div>`;

    el.querySelectorAll("[data-pack-task]").forEach((b) => {
      b.onclick = () => {
        const name = company + " — " + packs[company][Number(b.dataset.packTask)];

        if (!db.tasks.some((t) => t.name === name)) {
          db.tasks.push({ id: uid(), name, date: "", done: false });
          save();
        }

        renderPack();
        toast("Added to planner.");
      };
    });
  }

  /* =========================
     NAVIGATION AND INITIALIZATION
  ========================= */

  function init() {
    initResume();
    initMatch();
    initCover();
    initApplications();
    initPlanner();
    initInterview();
    initAptitude();
    initPacks();

    document.addEventListener("click", (e) => {
      const button = e.target.closest("[data-page]");
      if (!button) return;

      e.preventDefault();
      showPage(button.dataset.page);
    });

    $("menuToggle").onclick = () => {
      $("sidebar").classList.toggle("open");
      $("sidebarOverlay").classList.toggle("open");
    };

    $("sidebarOverlay").onclick = closeSidebar;

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeSidebar();
    });

    window.addEventListener("hashchange", () => {
      showPage(location.hash.slice(1), false);
    });

    showPage(location.hash.slice(1) || "dashboard", false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
