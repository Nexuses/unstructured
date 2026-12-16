import type { Topic } from "@/lib/types";

export const TOPIC_ORDER = [
  "tech-in-education",
  "teaching-learning",
  "testing-assessment",
  "teacher-development",
  "student-wellbeing",
] as const;

export const TOPICS: Record<string, Topic> = {
  "tech-in-education": {
    slug: "tech-in-education",
    name: "Tech in Education",
    description:
      "Screens, devices, online learning and AI: what the evidence says helps children learn, what gets in the way, and how to set sensible rules at home and in school.",
    tipBlock: 8,
  },
  "teaching-learning": {
    slug: "teaching-learning",
    name: "Teaching & Learning",
    description:
      "How children learn and the teaching that helps them, from early reading and play to projects, homework and the classroom routines that keep students curious.",
    tipBlock: 0,
  },
  "testing-assessment": {
    slug: "testing-assessment",
    name: "Testing & Assessment",
    description:
      "Board exams, report cards, tuition and everyday classroom checks: what they measure, what they miss, and how parents and teachers can make sense of the results.",
    tipBlock: 4,
  },
  "teacher-development": {
    slug: "teacher-development",
    name: "Teacher Development",
    description:
      "How teachers keep growing through coaching, classroom observation, time to plan and learning from colleagues, and the school leadership that makes it possible.",
    tipBlock: 2,
  },
  "student-wellbeing": {
    slug: "student-wellbeing",
    name: "Student Well-Being",
    description:
      "Stress, motivation, confidence and belonging: the conditions that help children feel safe enough to learn, and the early signs that a child is struggling.",
    tipBlock: 6,
  },
};

export const SUBTOPIC_DESCRIPTIONS: Record<string, string> = {
  "tech-in-education|Screen Time":
    "How much, what kind and when: making screens work for children at home and in school.",
  "tech-in-education|School Technology":
    "Smart boards, tablets and labs: planning technology that teachers actually use.",
  "tech-in-education|AI in Education":
    "Chatbots, homework and honest work: practical ground rules for classrooms and homes.",
  "tech-in-education|Blended Learning":
    "Mixing online and in-person learning so that each does what it does best.",
  "teaching-learning|Differentiated Instruction":
    "Teaching a mixed-ability class without writing a separate lesson for every child.",
  "teaching-learning|Reading & Literacy":
    "How children learn to read, and how to keep them reading as they grow.",
  "teaching-learning|Early Childhood":
    "Play, talk and routines in the years before Grade 3, when the foundations are laid.",
  "teaching-learning|NEP 2020":
    "What the National Education Policy changes for schools, teachers and families.",
  "teaching-learning|Project-Based Learning":
    "Planning projects that teach the syllabus, not just fill the timetable.",
  "teaching-learning|Homework":
    "What homework is for, how much helps, and how parents can support it.",
  "teaching-learning|Student Engagement":
    "Why children switch off in class, and what brings their curiosity back.",
  "teaching-learning|Critical Thinking":
    "Building reasoning and questioning into everyday subject lessons.",
  "teaching-learning|Choosing a School":
    "What to look for, and what to ask, when you choose a school.",
  "teaching-learning|Language":
    "Mother tongue, English and more: how children learn in more than one language.",
  "testing-assessment|Report Cards":
    "Reading marks, grades and descriptors, and what schools are starting to report next.",
  "testing-assessment|Coaching & Tuition":
    "When extra classes help, and when they only fill the week.",
  "testing-assessment|Classroom Assessment":
    "Quick, everyday checks that show teachers what students have understood.",
  "teacher-development|School Leadership":
    "How principals build a school where teachers keep improving.",
  "teacher-development|Planning Time":
    "Protecting the hours teachers need to prepare good lessons.",
  "teacher-development|Peer Learning":
    "Teachers learning from each other through observation and shared planning.",
  "student-wellbeing|Exam Stress":
    "Spotting pressure early, and supporting children through board exams.",
  "student-wellbeing|Motivation":
    "Praise, rewards and the things that keep children trying.",
  "student-wellbeing|Confidence":
    "Helping children who have stopped believing they can do well.",
  "student-wellbeing|Student Engagement":
    "Boredom, challenge and belonging: why some children drift away from school.",
  "student-wellbeing|Sleep & Routines":
    "Sleep, play and screens: building a day that leaves room for learning.",
};

export const AUDIENCE_LABELS = {
  P: "For Parents",
  T: "For Teachers",
  L: "For School Leaders",
  E: "For Everyone",
} as const;

export const AUDIENCE_SLUGS = {
  P: "for-parents",
  T: "for-teachers",
  L: "for-leaders",
  E: "latest",
} as const;

export const FORMAT_SLUGS: Record<string, string> = {
  "Expert Talk": "expert-talks",
  "Classroom Case": "classroom-cases",
  Explainer: "explainers",
  "The Big Idea": "newsletter",
  "Reading List": "reading-lists",
};

export const NAV_ITEMS = [
  { href: "/latest", label: "Latest", key: "latest" },
  { href: "/topics", label: "Topics", key: "topics" },
  { href: "/classroom-cases", label: "Classroom Cases", key: "classroom-cases" },
  { href: "/newsletter", label: "Newsletter", key: "newsletter" },
  { href: "/reading-lists", label: "Reading Lists", key: "reading-lists" },
  { href: "/the-forum", label: "The Forum", key: "the-forum", accent: true },
] as const;

export const HERO_IDS = [
  "screen-time-three-questions",
  "differentiation-class-of-45",
  "observation-without-fear",
] as const;

export const TREND_IDS = [
  "tuition-trap",
  "mother-tongue-first",
  "beyond-marks",
  "students-stop-asking-questions",
] as const;

export const FORUM_HOME_IDS = ["f1", "f2", "f6"] as const;

export const NEWSLETTER_ISSUES = [
  {
    slug: "december-2026",
    month: "December 2026",
    title: ["Beyond the", "Report Card"],
    bg: "#040F21",
    img: "marksbig",
    note: "December is report-card month in many Indian schools. This issue looks at what a mark can tell parents, teachers and principals, what it can’t, and how schools are beginning to report on the rest.",
    ids: [
      "what-marks-tell-us",
      "beyond-marks",
      "praise-effort-marks",
      "exit-ticket",
      "case-parents-assessment",
    ],
    current: true,
  },
  {
    slug: "november-2026",
    month: "November 2026",
    title: ["Growing Up", "With Screens"],
    bg: "#0015FC",
    img: "screens",
    note: "",
    ids: [] as string[],
    current: false,
  },
  {
    slug: "october-2026",
    month: "October 2026",
    title: ["Learning", "to Read"],
    bg: "#0A1A9E",
    img: "readteach",
    note: "",
    ids: [] as string[],
    current: false,
  },
  {
    slug: "september-2026",
    month: "September 2026",
    title: ["The Teachers", "Who Stay"],
    bg: "#4F5CFF",
    img: "peers",
    note: "",
    ids: [] as string[],
    current: false,
  },
];

export const LATEST_FILTERS = [
  { key: "all", label: "All" },
  { key: "P", label: "For Parents" },
  { key: "T", label: "For Teachers" },
  { key: "L", label: "For School Leaders" },
  { key: "Expert Talk", label: "Expert Talks" },
  { key: "Classroom Case", label: "Classroom Cases" },
  { key: "Explainer", label: "Explainers" },
  { key: "Reading List", label: "Reading Lists" },
] as const;
