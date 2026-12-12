export interface SkillDomainDefinition {
  id: string;
  label: string;
  shortLabel: string;
  keywords: string[];
}

export const MENTOR_SKILL_DOMAINS: SkillDomainDefinition[] = [
  {
    id: "software",
    label: "Lập trình & Phần mềm",
    shortLabel: "Lập trình",
    keywords: [
      "react",
      "vue",
      "angular",
      "next",
      "typescript",
      "javascript",
      "html",
      "css",
      "tailwind",
      "frontend",
      "backend",
      "fullstack",
      "java",
      "spring",
      "node",
      "express",
      "nestjs",
      "python",
      "django",
      "fastapi",
      "flask",
      "go",
      "golang",
      "rust",
      "c#",
      "csharp",
      ".net",
      "dotnet",
      "php",
      "laravel",
      "ruby",
      "flutter",
      "dart",
      "swift",
      "kotlin",
      "android",
      "ios",
      "mobile",
      "sql",
      "mysql",
      "postgres",
      "mongodb",
      "redis",
      "graphql",
      "api",
      "microservice",
      "system design",
      "architecture",
      "dsa",
      "algorithm",
      "oop",
      "testing",
      "qa",
      "automation",
      "c++",
      "unity",
      "game",
    ],
  },
  {
    id: "ai-data",
    label: "AI & Dữ liệu",
    shortLabel: "AI & Data",
    keywords: [
      "ai",
      "artificial intelligence",
      "machine learning",
      "deep learning",
      "nlp",
      "computer vision",
      "llm",
      "prompt",
      "data",
      "analytics",
      "bi",
      "power bi",
      "tableau",
      "pandas",
      "pytorch",
      "tensorflow",
      "scikit",
      "spark",
      "hadoop",
      "etl",
      "warehouse",
      "statistics",
      "gen ai",
      "rag",
    ],
  },
  {
    id: "cloud-devops",
    label: "Cloud, DevOps & Bảo mật",
    shortLabel: "Cloud & DevOps",
    keywords: [
      "aws",
      "azure",
      "gcp",
      "cloud",
      "docker",
      "kubernetes",
      "k8s",
      "devops",
      "ci/cd",
      "cicd",
      "jenkins",
      "terraform",
      "linux",
      "nginx",
      "security",
      "cyber",
      "pentest",
      "network",
      "sre",
      "blockchain",
      "web3",
      "solidity",
    ],
  },
  {
    id: "design-product",
    label: "Thiết kế & Sản phẩm",
    shortLabel: "Design & Product",
    keywords: [
      "ui",
      "ux",
      "figma",
      "design",
      "graphic",
      "brand",
      "branding",
      "product",
      "pm",
      "po",
      "ba",
      "business analyst",
      "wireframe",
      "prototype",
      "photoshop",
      "illustrator",
      "after effects",
      "video",
      "motion",
      "3d",
      "blender",
      "creative",
    ],
  },
  {
    id: "business-marketing",
    label: "Kinh doanh & Marketing",
    shortLabel: "Kinh doanh",
    keywords: [
      "marketing",
      "seo",
      "sem",
      "ads",
      "content",
      "copywriting",
      "social",
      "growth",
      "sales",
      "b2b",
      "startup",
      "founder",
      "business",
      "finance",
      "accounting",
      "investment",
      "ecommerce",
      "e-commerce",
      "supply chain",
      "operation",
      "strategy",
      "hr",
      "recruit",
      "management",
    ],
  },
  {
    id: "career-soft",
    label: "Kỹ năng mềm & Nghề nghiệp",
    shortLabel: "Nghề nghiệp",
    keywords: [
      "career",
      "interview",
      "cv",
      "resume",
      "portfolio",
      "english",
      "ielts",
      "toeic",
      "communication",
      "leadership",
      "agile",
      "scrum",
      "kanban",
      "presentation",
      "public speaking",
      "negotiation",
      "coaching",
      "mentoring",
      "soft skill",
      "kỹ năng",
      "phỏng vấn",
      "giao tiếp",
      "lãnh đạo",
    ],
  },
];

const SPECIAL_SKILL_LABELS: Record<string, string> = {
  ui: "UI",
  ux: "UX",
  ui_ux: "UI/UX",
  "ui/ux": "UI/UX",
  ai: "AI",
  ml: "ML",
  nlp: "NLP",
  llm: "LLM",
  sql: "SQL",
  nosql: "NoSQL",
  aws: "AWS",
  gcp: "GCP",
  api: "API",
  rest: "REST",
  html: "HTML",
  css: "CSS",
  seo: "SEO",
  sem: "SEM",
  qa: "QA",
  ba: "BA",
  pm: "PM",
  po: "PO",
  hr: "HR",
  bi: "BI",
  "ci/cd": "CI/CD",
  cicd: "CI/CD",
  devops: "DevOps",
  nodejs: "Node.js",
  node_js: "Node.js",
  nextjs: "Next.js",
  next_js: "Next.js",
  reactjs: "React",
  typescript: "TypeScript",
  javascript: "JavaScript",
  postgresql: "PostgreSQL",
  mysql: "MySQL",
  mongodb: "MongoDB",
  graphql: "GraphQL",
  ielts: "IELTS",
  toeic: "TOEIC",
  cv: "CV",
  "c#": "C#",
  "c++": "C++",
  ".net": ".NET",
};

/**
 * Normalize a skill string into a stable comparison key.
 */
export function normalizeSkillKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

/**
 * Format stored skill tokens (e.g. JAVA_CORE, REACT_JS) into crisp human-readable labels.
 */
export function formatSkillDisplayName(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const lower = trimmed.toLowerCase();
  if (SPECIAL_SKILL_LABELS[lower]) {
    return SPECIAL_SKILL_LABELS[lower];
  }

  // If skill looks like UPPER_SNAKE_CASE or all uppercase multi-word, convert cleanly
  const isAllUpperToken =
    trimmed === trimmed.toUpperCase() && /[A-Z]/.test(trimmed);

  if (isAllUpperToken || trimmed.includes("_")) {
    return trimmed
      .replace(/_/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => {
        const lw = word.toLowerCase();
        if (SPECIAL_SKILL_LABELS[lw]) return SPECIAL_SKILL_LABELS[lw];
        return lw.charAt(0).toUpperCase() + lw.slice(1);
      })
      .join(" ");
  }

  return trimmed;
}

/**
 * Classify a skill (and optionally specialization text) into one of the clean domain buckets.
 */
export function classifySkillDomain(skill: string): string {
  const normalized = normalizeSkillKey(skill);
  if (!normalized) return "other";

  for (const domain of MENTOR_SKILL_DOMAINS) {
    for (const kw of domain.keywords) {
      if (kw.length <= 3) {
        // Require word boundary for short acronyms like "ai", "ui", "ux", "go", "pm", "ba", "qa"
        const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(`(^|[\\s/+-])${escaped}($|[\\s/+-])`, "i");
        if (regex.test(normalized)) {
          return domain.id;
        }
      } else if (normalized.includes(kw)) {
        return domain.id;
      }
    }
  }

  return "other";
}

export function getDomainLabel(domainId: string): string {
  if (domainId === "all") return "Tất cả lĩnh vực";
  if (domainId === "other") return "Chuyên môn khác";
  return (
    MENTOR_SKILL_DOMAINS.find((d) => d.id === domainId)?.label ||
    "Chuyên môn khác"
  );
}
