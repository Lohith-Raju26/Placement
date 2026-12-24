"use strict";

const $ = id => document.getElementById(id);
const $$ = selector => [...document.querySelectorAll(selector)];

const PREFIX = "placement-studio:";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    alert("Browser storage is unavailable. Changes may not be saved.");
    return false;
  }
}

function node(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function formData(form) {
  return Object.fromEntries(
    [...new FormData(form)].map(([k, v]) => [k, String(v).trim()])
  );
}

function fillForm(form, values) {
  Object.entries(values || {}).forEach(([key, value]) => {
    const field = form.elements.namedItem(key);
    if (field && typeof value === "string") field.value = value;
  });
}

function option(value, label) {
  const el = document.createElement("option");
  el.value = value;
  el.textContent = label;
  return el;
}

let level = Number(read("demoLevel", 0));
if (![0, 1, 2, 3].includes(level)) level = 0;

let currentPage = "home";
let jobs = read("jobs", []);
if (!Array.isArray(jobs)) jobs = [];

let template = read("template", "modern");
let resumeColor = read("resumeColor", "#635bff");
let resumeFont = read("resumeFont", "Arial");
let roadmap = read("roadmap", []);
if (!Array.isArray(roadmap)) roadmap = [];

let practiced = read("practiced", []);
if (!Array.isArray(practiced)) practiced = [];

let quizBest = Number(read("quizBest", 0)) || 0;
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;
let questionIndex = 0;
let currentQuestion = null;
let lastAnalysis = false;
let letterGenerated = false;

function navigate(page) {
  if (!$(page) || !$(page).classList.contains("page")) return;

  currentPage = page;

  $$(".page").forEach(el => {
    el.hidden = el.id !== page;
  });

  $$("#navigation [data-go]").forEach(el => {
    el.classList.toggle("active", el.dataset.go === page);
  });

  if (page === "dashboard") renderDashboard();
  if (page === "resume") renderResume();
  if (page === "resumePro") renderGallery();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

$$("[data-go]").forEach(btn => {
  btn.addEventListener("click", () => navigate(btn.dataset.go));
});

function applyAccess() {
  $("accessPill").textContent =
    level === 0 ? "Free workspace" : "Demo · Level " + level;

  $("demoLevel").value = String(level);

  $$(".premium-content").forEach(el => {
    el.hidden = level < Number(el.dataset.level);
  });

  $$(".locked").forEach(el => {
    const required = Number(el.dataset.level);
    el.hidden = level >= required;
    el.replaceChildren();

    if (!el.hidden) {
      const plan = STUDIO.packages.find(p => p.level === required);
      el.append(
        node("h3", "Premium tool locked"),
        node("p", `Requires ${plan.name} — ₹${plan.price} lifetime.`)
      );
      const btn = node("button", "View Plans", "primary");
      btn.onclick = () => navigate("pricing");
      el.append(btn);
    }
  });

  const selected = STUDIO.templates.find(t => t.id === template);
  if (!selected || selected.level > level) template = "modern";

  renderTemplateOptions();
  renderGallery();
  renderResume();
}

function applyAppearance() {
  const themes = ["cosmic", "ocean", "emerald", "light"];
  const fonts = ["Outfit", "Space Grotesk", "DM Sans"];

  let theme = read("theme", "cosmic");
  let font = read("font", "Outfit");

  if (!themes.includes(theme)) theme = "cosmic";
  if (!fonts.includes(font)) font = "Outfit";

  document.body.dataset.theme = theme;
  document.documentElement.style.setProperty(
    "--font", `"${font}", Arial, sans-serif`
  );

  $("themeSelect").value = theme;
  $("fontSelect").value = font;
}

$("themeSelect").onchange = e => {
  save("theme", e.target.value);
  applyAppearance();
};

$("fontSelect").onchange = e => {
  save("font", e.target.value);
  applyAppearance();
};

$("demoLevel").onchange = e => {
  level = Number(e.target.value);
  save("demoLevel", level);
  applyAccess();
  renderDashboard();
};

function renderPricing() {
  const container = $("pricingCards");
  container.replaceChildren();

  STUDIO.packages.forEach(plan => {
    const card = node("article", undefined, "card tool-card");
    card.append(
      node("span", plan.level === 0 ? "FREE" : "LIFETIME", "mini-label"),
      node("h3", plan.name),
      node("div", "₹" + plan.price, "price")
    );

    const list = node("ul", undefined, "plan-list");
    plan.features.forEach(f => list.append(node("li", f)));
    card.append(list);

    const btn = node(
      "button",
      plan.level === 0 ? "Open Free Tools" : "Preview in Demo",
      "secondary"
    );

    btn.onclick = () => {
      if (plan.level === 0) {
        navigate("resume");
      } else {
        navigate("settings");
      }
    };

    card.append(btn);
    container.append(card);
  });
}

function renderTemplateOptions() {
  const select = $("templateSelect");
  select.replaceChildren();

  STUDIO.templates.filter(t => t.level <= level).forEach(t => {
    select.append(option(t.id, t.name));
  });

  select.value = template;
}

function renderGallery() {
  const gallery = $("gallery");
  gallery.replaceChildren();

  STUDIO.templates.forEach(t => {
    const btn = node("button", undefined, "template-tile");
    btn.type = "button";
    btn.classList.toggle("selected", template === t.id);

    const sample = node("div", undefined, "template-sample");
    sample.style.setProperty("--paper-accent", t.color);
    sample.append(node("b"));
    for (let i = 0; i < 5; i++) sample.append(node("i"));

    btn.append(sample, node("strong", t.name));

    if (t.level > level) {
      btn.append(node("p", "Premium · Locked", "muted"));
      btn.onclick = () => navigate("pricing");
    } else {
      btn.onclick = () => {
        setTemplate(t.id);
        navigate("resume");
      };
    }

    gallery.append(btn);
  });
}

function setTemplate(id) {
  const t = STUDIO.templates.find(item => item.id === id);
  if (!t || t.level > level) return;

  template = id;
  resumeColor = t.color;
  save("template", template);
  save("resumeColor", resumeColor);
  $("resumeColor").value = resumeColor;
  renderTemplateOptions();
  renderGallery();
  renderResume();
}

$("templateSelect").onchange = e => setTemplate(e.target.value);

$("resumeColor").value = resumeColor;
$("resumeFont").value = resumeFont;

$("resumeColor").oninput = e => {
  if (level < 1) return;
  resumeColor = e.target.value;
  save("resumeColor", resumeColor);
  renderResume();
};

$("resumeFont").onchange = e => {
  if (level < 1) return;
  resumeFont = e.target.value;
  save("resumeFont", resumeFont);
  renderResume();
};

function renderResume() {
  const data = formData($("resumeForm"));
  const paper = $("resumePaper");

  paper.replaceChildren();
  paper.className = "resume-paper " + template;

  const selected = STUDIO.templates.find(t => t.id === template);
  const color = level >= 1 ? resumeColor : (selected?.color || "#635bff");
  paper.style.setProperty("--paper-accent", color);
  paper.style.fontFamily = level >= 1 ? resumeFont : "Arial";

  paper.append(node("h1", data.name || "Your Name"));

  if (data.title) paper.append(node("p", data.title));

  const contact = [data.email, data.phone, data.location, data.links]
    .filter(Boolean).join(" | ");

  paper.append(node("p", contact || "Email | Phone | Location"));

  const sections = [
    ["Career Summary", "summary"],
    ["Education", "education"],
    ["Skills", "skills"],
    ["Projects", "projects"],
    ["Experience", "experience"],
    ["Certifications", "certs"]
  ];

  sections.forEach(([title, key]) => {
    if (data[key]) {
      paper.append(node("h3", title), node("p", data[key]));
    }
  });
}

fillForm($("resumeForm"), read("resume", {}));

$("resumeForm").addEventListener("input", renderResume);

$("resumeForm").onsubmit = e => {
  e.preventDefault();
  const ok = save("resume", formData(e.target));
  $("resumeStatus").textContent = ok ? "Draft saved in this browser." : "Unable to save.";
};

$("clearResume").onclick = () => {
  if (!confirm("Clear your resume and saved draft?")) return;
  $("resumeForm").reset();
  save("resume", {});
  renderResume();
  $("resumeStatus").textContent = "Resume cleared.";
};

$("printResume").onclick = () => {
  if (!$("resumeForm").reportValidity()) return;
  window.print();
};

STUDIO.statuses.forEach(s => $("jobStatus").append(option(s, s)));

function renderJobs() {
  const list = $("jobList");
  list.replaceChildren();
  $("jobCount").textContent = `${jobs.length} applications`;

  if (!jobs.length) list.append(node("p", "No applications yet."));

  jobs.forEach((job, index) => {
    const item = node("div", undefined, "job-item");
    item.append(
      node("h3", job.company),
      node("p", `${job.role} · ${job.date}`)
    );

    if (job.notes) item.append(node("p", job.notes));

    const controls = node("div", undefined, "actions");
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Application status");

    STUDIO.statuses.forEach(s => select.append(option(s, s)));
    select.value = job.status;

    select.onchange = () => {
      jobs[index].status = select.value;
      save("jobs", jobs);
    };

    const del = node("button", "Delete", "secondary");
    del.onclick = () => {
      if (!confirm("Delete this application?")) return;
      jobs.splice(index, 1);
      save("jobs", jobs);
      renderJobs();
    };

    controls.append(select, del);
    item.append(controls);
    list.append(item);
  });
}

$("jobForm").onsubmit = e => {
  e.preventDefault();
  jobs.push(formData(e.target));
  save("jobs", jobs);
  e.target.reset();
  renderJobs();
};

$("letterForm").onsubmit = e => {
  e.preventDefault();
  const d = formData(e.target);

  $("letterOutput").value =
`Dear Hiring Manager,

I am writing to apply for the ${d.role} position at ${d.company}.

My relevant skills include ${d.skills}. I would welcome the opportunity to apply these skills and contribute to your team.

${d.reason || `I am interested in discussing how my background aligns with the requirements of this role.`}

Thank you for considering my application. I look forward to the opportunity to discuss my suitability for the position.

Sincerely,
${d.name}`;

  letterGenerated = true;
};

$$(".copy").forEach(btn => {
  btn.onclick = async () => {
    const field = $(btn.dataset.copy);
    if (!field.value.trim()) return;

    try {
      await navigator.clipboard.writeText(field.value);
      const previous = btn.textContent;
      btn.textContent = "Copied ✓";
      setTimeout(() => { btn.textContent = previous; }, 1500);
    } catch {
      field.focus();
      field.select();
      alert("Text selected. Press Ctrl+C to copy.");
    }
  };
});

function keywordGroup(text) {
  const lower = text.toLowerCase();

  if (/python|machine learning|data analysis|statistics|sql/.test(lower)) {
    return STUDIO.keywords.data;
  }
  if (/software|developer|programming|engineer|coding/.test(lower)) {
    return STUDIO.keywords.software;
  }
  if (/design|ux|figma/.test(lower)) {
    return STUDIO.keywords.design;
  }
  if (/management|manager|business/.test(lower)) {
    return STUDIO.keywords.management;
  }

  return STUDIO.keywords.general;
}

function unique(values) {
  return [...new Set(values.map(v => v.trim().toLowerCase()).filter(Boolean))];
}

function wordMatch(text, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(^|[^a-z0-9])" + escaped + "([^a-z0-9]|$)", "i").test(text);
}

$("atsForm").onsubmit = e => {
  e.preventDefault();
  if (level < 1) return;

  const d = formData(e.target);
  const keywords = d.keywords
    ? unique(d.keywords.split(","))
    : unique(keywordGroup(d.text));

  const matched = keywords.filter(k => wordMatch(d.text, k));
  const missing = keywords.filter(k => !wordMatch(d.text, k));

  const checks = [
    ["Contact email", /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(d.text)],
    ["Education section", /education|degree|university|college/i.test(d.text)],
    ["Skills section", /skills|technologies|competencies/i.test(d.text)],
    ["Experience or projects", /experience|internship|projects/i.test(d.text)]
  ];

  const score = Math.round(
    100 * (matched.length + checks.filter(c => c[1]).length) /
    (keywords.length + checks.length)
  );

  $("atsResult").textContent =
`Heuristic score: ${score}/100

Structure checks:
${checks.map(([name, ok]) => `${ok ? "✓" : "–"} ${name}`).join("\n")}

Matched keywords:
${matched.join(", ") || "None"}

Missing keywords:
${missing.join(", ") || "None"}

Only add keywords that truthfully describe your skills. This is a simple text-based checker, not an employer ATS score.`;

  lastAnalysis = true;
};

$("summaryForm").onsubmit = e => {
  e.preventDefault();
  if (level < 1) return;

  const d = formData(e.target);
  const intro = d.level === "Fresher"
    ? `Motivated entry-level candidate seeking a ${d.role} opportunity.`
    : d.level === "Intern"
      ? `Aspiring ${d.role} with a strong interest in practical learning.`
      : `Professional seeking to contribute to a ${d.role} role.`;

  $("summaryOutput").value =
`${intro} Skilled in ${d.skills}. Eager to apply these skills to meaningful projects, collaborate with teams and continue developing professionally.

Suggested role keywords to consider:
${keywordGroup(d.role + " " + d.skills).join(", ")}

Edit the summary to reflect your actual experience.`;
};

STUDIO.careerTools.forEach(t => {
  $("careerType").append(option(t.id, t.name));
});

$("careerForm").onsubmit = e => {
  e.preventDefault();
  if (level < 2) return;

  const d = formData(e.target);
  const company = d.company || "your organization";
  let output = "";

  if (d.type === "headline") {
    output = `${d.role} | ${d.skills} | Open to Opportunities`;
  } else if (d.type === "about") {
    output =
`I am ${d.name}, with an interest in ${d.role} opportunities.

My skills include ${d.skills}. I enjoy learning, solving problems and applying my knowledge to practical projects.

${d.details || "I am interested in connecting with professionals and exploring relevant career opportunities."}`;
  } else if (d.type === "email") {
    output =
`Subject: Regarding ${d.role} Opportunity

Dear Hiring Team,

I hope you are doing well. I am writing to express my interest in the ${d.role} opportunity at ${company}.

My relevant skills include ${d.skills}.

${d.details || "I would appreciate the opportunity to discuss how my background aligns with the role."}

Thank you for your time and consideration.

Regards,
${d.name}`;
  } else {
    output =
`Subject: Follow-up on ${d.role} Application

Dear Hiring Team,

I hope you are doing well. I am following up on my application for the ${d.role} position at ${company}.

I remain interested in the opportunity and would appreciate any updates regarding the application process.

${d.details || "Please let me know if you need any additional information."}

Thank you for your time.

Regards,
${d.name}`;
  }

  $("careerOutput").value = output;
};

const stopWords = new Set(
  "the and for with that this from your you our are will have has a an to of in on is be or as at by it we us job role work team experience skills required ability".split(" ")
);

function extractKeywords(text) {
  const words = text.toLowerCase().match(/[a-z][a-z0-9+#.-]{2,}/g) || [];
  const counts = new Map();

  words.forEach(w => {
    if (!stopWords.has(w)) counts.set(w, (counts.get(w) || 0) + 1);
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word]) => word);
}

$("matchForm").onsubmit = e => {
  e.preventDefault();
  if (level < 2) return;

  const d = formData(e.target);
  const keywords = extractKeywords(d.job);
  const matched = keywords.filter(k => wordMatch(d.resume, k));
  const missing = keywords.filter(k => !wordMatch(d.resume, k));
  const percent = keywords.length
    ? Math.round(matched.length / keywords.length * 100)
    : 0;

  $("matchResult").textContent =
`Keyword overlap: ${percent}%

Matched:
${matched.join(", ") || "None"}

Not found:
${missing.join(", ") || "None"}

This is a word-overlap estimate, not a hiring probability. Review missing terms and add only relevant, truthful skills.`;
};

Object.keys(STUDIO.interviews).forEach(category => {
  $("interviewCategory").append(option(category, category));
});

function showQuestion() {
  const category = $("interviewCategory").value;
  const bank = STUDIO.interviews[category];

  currentQuestion = bank[questionIndex % bank.length];

  $("interviewQuestion").textContent = currentQuestion.q;
  $("interviewHint").textContent = currentQuestion.hint;
  $("interviewHint").hidden = true;
  $("showHint").textContent = "Show Answer Guide";
  $("practiceAnswer").value = "";
  $("practiceStatus").textContent = "";
}

$("interviewCategory").onchange = () => {
  questionIndex = 0;
  showQuestion();
};

$("nextQuestion").onclick = () => {
  questionIndex++;
  showQuestion();
};

$("showHint").onclick = () => {
  $("interviewHint").hidden = !$("interviewHint").hidden;
  $("showHint").textContent = $("interviewHint").hidden
    ? "Show Answer Guide" : "Hide Answer Guide";
};

$("markPracticed").onclick = () => {
  if (level < 3 || !currentQuestion) return;

  if (!$("practiceAnswer").value.trim()) {
    $("practiceStatus").textContent = "Write your practice answer first.";
    return;
  }

  if (!practiced.includes(currentQuestion.q)) {
    practiced.push(currentQuestion.q);
    save("practiced", practiced);
  }

  $("practiceStatus").textContent = "Practice recorded.";
};

function renderQuiz() {
  const options = $("quizOptions");
  options.replaceChildren();
  $("quizFeedback").textContent = "";
  $("quizNext").disabled = true;
  quizAnswered = false;

  if (quizIndex >= STUDIO.quiz.length) {
    $("quizProgress").textContent = "Quiz complete";
    $("quizQuestion").textContent =
      `Score: ${quizScore}/${STUDIO.quiz.length}`;
    return;
  }

  const q = STUDIO.quiz[quizIndex];
  $("quizProgress").textContent =
    `Question ${quizIndex + 1} of ${STUDIO.quiz.length}`;

  $("quizQuestion").textContent = q.q;

  q.options.forEach((text, index) => {
    const btn = node("button", text, "secondary");

    btn.onclick = () => {
      if (quizAnswered || level < 3) return;
      quizAnswered = true;

      const correct = index === q.answer;
      if (correct) quizScore++;

      $("quizFeedback").textContent =
        `${correct ? "Correct!" : "Incorrect."} ${q.explanation}`;

      $$("#quizOptions button").forEach(b => b.disabled = true);
      $("quizNext").disabled = false;
    };

    options.append(btn);
  });
}

$("quizNext").onclick = () => {
  if (!quizAnswered) return;

  quizIndex++;

  if (quizIndex >= STUDIO.quiz.length) {
    quizBest = Math.max(quizBest, quizScore);
    save("quizBest", quizBest);
  }

  renderQuiz();
};

$("quizRestart").onclick = () => {
  quizIndex = 0;
  quizScore = 0;
  renderQuiz();
};

$("introForm").onsubmit = e => {
  e.preventDefault();
  if (level < 3) return;

  const d = formData(e.target);

  $("introOutput").value =
`Hello, my name is ${d.name}. My background is in ${d.background}, and I am interested in ${d.role} opportunities.

My skills include ${d.skills}.
${d.project ? `One project or achievement I would like to highlight is ${d.project}.` : ""}

I am eager to apply my knowledge, learn from experienced professionals and contribute to your team.

Thank you for the opportunity to introduce myself.`;
};

$("salaryForm").onsubmit = e => {
  e.preventDefault();
  if (level < 3) return;

  const d = formData(e.target);

  $("salaryOutput").value =
`Thank you for discussing the ${d.role} opportunity with me.

Based on my relevant strengths in ${d.strengths}, I am targeting a compensation of around ${d.salary}.

I would be happy to discuss the overall compensation package, responsibilities and growth opportunities.

Preparation checklist:
• Research the role's market range.
• Clarify fixed and variable compensation.
• Explain your relevant skills and achievements.
• Consider benefits and the complete offer.`;
};

function renderRoadmap() {
  const list = $("roadmap");
  list.replaceChildren();

  STUDIO.roadmap.forEach((task, index) => {
    const label = node("label", undefined, "roadmap-item");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = roadmap.includes(index);

    check.onchange = () => {
      if (check.checked) {
        if (!roadmap.includes(index)) roadmap.push(index);
      } else {
        roadmap = roadmap.filter(i => i !== index);
      }

      save("roadmap", roadmap);
    };

    label.append(check, node("span", task));
    list.append(label);
  });
}

function renderDashboard() {
  const stats = $("dashboardStats");
  stats.replaceChildren();

  const draft = read("resume", {});
  const cards = [
    ["Applications", jobs.length],
    ["Interviews", jobs.filter(j => j.status === "Interview").length],
    ["Offers", jobs.filter(j => j.status === "Offer").length],
    ["Resume", draft.name ? "Saved" : "Not saved"]
  ];

  if (level >= 3) {
    cards.push(["Questions practiced", practiced.length]);
    cards.push(["Best aptitude score", `${quizBest}/${STUDIO.quiz.length}`]);
  }

  cards.forEach(([label, value]) => {
    const card = node("div", undefined, "card");
    card.append(node("p", label), node("div", String(value), "price"));
    stats.append(card);
  });

  const progress = $("progressList");
  progress.replaceChildren();

  if (level >= 3) {
    const percent = Math.round(
      roadmap.filter(i => i >= 0 && i < STUDIO.roadmap.length).length /
      STUDIO.roadmap.length * 100
    );

    progress.append(node("p", `Placement roadmap: ${percent}% complete`));

    const track = node("div", undefined, "progress-track");
    const fill = node("div", undefined, "progress-fill");
    fill.style.width = percent + "%";
    track.append(fill);
    progress.append(track);
  } else {
    progress.append(node("p", "Your free workspace is ready. Build a resume and add job applications to get started."));
  }
}

applyAppearance();
renderPricing();
applyAccess();
renderJobs();
renderRoadmap();
showQuestion();
renderQuiz();
renderDashboard();
navigate("home");
