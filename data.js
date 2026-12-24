"use strict";

const STUDIO = {
  packages: [
    {
      level: 0,
      name: "Free Workspace",
      price: 0,
      features: [
        "Resume Builder",
        "Job Application Tracker",
        "Cover Letter Generator",
        "Basic resume templates",
        "PDF printing"
      ]
    },
    {
      level: 1,
      name: "Premium Resume",
      price: 29,
      features: [
        "All free tools",
        "Premium resume templates",
        "Custom resume colors and fonts",
        "ATS-style resume checker",
        "Professional summary generator",
        "Keyword suggestions"
      ]
    },
    {
      level: 2,
      name: "Career Package",
      price: 49,
      features: [
        "Everything in Premium Resume",
        "LinkedIn headline generator",
        "LinkedIn About generator",
        "Professional email generator",
        "HR follow-up email generator",
        "Job description matcher"
      ]
    },
    {
      level: 3,
      name: "Complete Placement Kit",
      price: 99,
      features: [
        "Everything in Career Package",
        "HR and technical question bank",
        "Mock interview practice",
        "Self-introduction generator",
        "Aptitude quizzes",
        "Placement preparation roadmap",
        "Salary negotiation scripts",
        "Placement readiness dashboard"
      ]
    }
  ],

  templates: [
    {
      id: "modern",
      name: "Modern",
      level: 0,
      color: "#635bff"
    },
    {
      id: "classic",
      name: "Classic",
      level: 0,
      color: "#343434"
    },
    {
      id: "executive",
      name: "Executive",
      level: 1,
      color: "#0f766e"
    },
    {
      id: "editorial",
      name: "Editorial",
      level: 1,
      color: "#9333ea"
    },
    {
      id: "minimal",
      name: "Minimal Pro",
      level: 1,
      color: "#b45309"
    }
  ],

  statuses: [
    "Applied",
    "Assessment",
    "Interview",
    "Offer",
    "Rejected"
  ],

  careerTools: [
    { id: "headline", name: "LinkedIn Headline" },
    { id: "about", name: "LinkedIn About" },
    { id: "email", name: "Professional Email" },
    { id: "followup", name: "HR Follow-up Email" }
  ],

  keywords: {
    software: [
      "Programming", "Data structures", "Algorithms",
      "Git", "Testing", "Debugging", "APIs"
    ],
    data: [
      "Python", "SQL", "Data analysis",
      "Statistics", "Visualization", "Machine learning"
    ],
    management: [
      "Communication", "Planning", "Leadership",
      "Coordination", "Reporting", "Teamwork"
    ],
    design: [
      "User research", "Prototyping", "Figma",
      "Usability", "Wireframes", "Accessibility"
    ],
    general: [
      "Communication", "Problem solving",
      "Teamwork", "Time management"
    ]
  },

  interviews: {
    HR: [
      {
        q: "Tell me about yourself.",
        hint: "Introduce your education, relevant skills, one project and your career goal."
      },
      {
        q: "Why should we hire you?",
        hint: "Connect your skills and a real achievement to the requirements of the role."
      },
      {
        q: "What is your greatest strength?",
        hint: "Name one strength and give a specific example of using it."
      },
      {
        q: "Describe a weakness you are improving.",
        hint: "Be honest and explain the steps you are taking to improve."
      },
      {
        q: "Describe a time you worked in a team.",
        hint: "Use situation, task, action and result."
      },
      {
        q: "Why do you want to work here?",
        hint: "Research the company and connect its work to your interests."
      },
      {
        q: "How do you handle deadlines?",
        hint: "Explain how you prioritize tasks and communicate progress."
      },
      {
        q: "Where do you see yourself in five years?",
        hint: "Describe realistic professional growth and skills you want to develop."
      }
    ],

    "CSE Fundamentals": [
      {
        q: "What is an array?",
        hint: "An indexed collection of elements. Explain access and typical operations."
      },
      {
        q: "What is the difference between a stack and a queue?",
        hint: "Stack uses LIFO; queue uses FIFO. Give an example of each."
      },
      {
        q: "What is object-oriented programming?",
        hint: "Explain objects, classes, encapsulation, inheritance and polymorphism."
      },
      {
        q: "What is time complexity?",
        hint: "Describe how running time grows with input size."
      },
      {
        q: "What is a database primary key?",
        hint: "A column or set of columns that uniquely identifies a row."
      },
      {
        q: "What is normalization?",
        hint: "Explain organizing relational data to reduce redundancy and anomalies."
      },
      {
        q: "What is an operating system?",
        hint: "Explain resource management, processes, memory and files."
      },
      {
        q: "What is the difference between TCP and UDP?",
        hint: "Discuss reliability, ordering and connection-oriented communication."
      }
    ],

    "Python": [
      {
        q: "What is a Python list?",
        hint: "A mutable ordered collection. Mention indexing and append."
      },
      {
        q: "What is a dictionary?",
        hint: "A mapping from hashable keys to values."
      },
      {
        q: "What is the difference between a tuple and a list?",
        hint: "Tuples are immutable; lists are mutable."
      },
      {
        q: "What is exception handling?",
        hint: "Explain try, except and finally with a simple example."
      },
      {
        q: "What is a function?",
        hint: "A reusable block of code defined with def."
      }
    ],

    "AI and ML": [
      {
        q: "What is machine learning?",
        hint: "A field that develops systems that learn patterns from data."
      },
      {
        q: "What is supervised learning?",
        hint: "Learning from labeled examples for tasks such as classification."
      },
      {
        q: "What is overfitting?",
        hint: "A model fits training data too closely and generalizes poorly."
      },
      {
        q: "What is a train-test split?",
        hint: "Separate data used to fit a model from data used to evaluate it."
      },
      {
        q: "What is classification?",
        hint: "Predicting a category, such as spam or not spam."
      }
    ]
  },

  quiz: [
    {
      q: "What is 25% of 240?",
      options: ["40", "50", "60", "80"],
      answer: 2,
      explanation: "25% is one quarter. 240 / 4 = 60."
    },
    {
      q: "Find the next number: 2, 4, 8, 16, ?",
      options: ["20", "24", "30", "32"],
      answer: 3,
      explanation: "Each number is multiplied by 2."
    },
    {
      q: "A car travels 120 km in 2 hours. Its average speed is:",
      options: ["40 km/h", "60 km/h", "80 km/h", "100 km/h"],
      answer: 1,
      explanation: "Speed = distance / time = 120 / 2."
    },
    {
      q: "If 3x + 6 = 21, what is x?",
      options: ["3", "4", "5", "7"],
      answer: 2,
      explanation: "3x = 15, so x = 5."
    },
    {
      q: "What is the average of 10, 20 and 30?",
      options: ["15", "20", "25", "30"],
      answer: 1,
      explanation: "(10 + 20 + 30) / 3 = 20."
    },
    {
      q: "Choose the correct sentence.",
      options: [
        "She go to college.",
        "She goes to college.",
        "She going college.",
        "She gone college."
      ],
      answer: 1,
      explanation: "Use 'goes' with the third-person singular subject."
    },
    {
      q: "A ratio is 2:3 and the total is 25. What is the first part?",
      options: ["5", "10", "15", "20"],
      answer: 1,
      explanation: "There are 5 parts. Each is 5, so 2 parts equal 10."
    },
    {
      q: "What is the probability of getting heads on a fair coin?",
      options: ["1/4", "1/3", "1/2", "1"],
      answer: 2,
      explanation: "One of two equally likely outcomes is heads."
    },
    {
      q: "Find the odd one out.",
      options: ["Square", "Circle", "Triangle", "Cube"],
      answer: 3,
      explanation: "A cube is three-dimensional; the others are two-dimensional."
    },
    {
      q: "Simple interest on ₹1,000 at 10% per year for 2 years is:",
      options: ["₹100", "₹200", "₹210", "₹300"],
      answer: 1,
      explanation: "SI = P × R × T / 100 = 1000 × 10 × 2 / 100."
    }
  ],

  roadmap: [
    "Prepare a complete resume",
    "Update LinkedIn profile",
    "Organize GitHub projects",
    "Revise programming fundamentals",
    "Practice data structures and algorithms",
    "Revise DBMS and SQL",
    "Practice quantitative aptitude",
    "Prepare a self-introduction",
    "Practice HR interview questions",
    "Complete a mock technical interview",
    "Apply to suitable jobs",
    "Track applications and follow up"
  ]
};
