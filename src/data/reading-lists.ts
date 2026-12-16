import type { ReadingListItem } from "@/lib/types";

export type ReadingListContent = {
  intro: string;
  items: ReadingListItem[];
};

function item(
  id: string,
  headline: string,
  url: string,
  source: string,
  description: string,
): ReadingListItem {
  return { id, headline, url, source, description };
}

export const READING_LISTS: Record<string, ReadingListContent> = {
  "ai-tutors-phone-bans-slow-down": {
    intro:
      "We spent the week with a short stack on machines in the classroom and phones in the pocket. None of these pieces tells a school to ban or buy anything overnight. They do ask you to slow down long enough to say what the tool is for, and what it will push aside. Open a piece in a new tab, then tick it here once you have actually read it — the headline itself does not count.",
    items: [
      item(
        "unesco-ai",
        "Guidance for generative AI in education and research",
        "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
        "UNESCO",
        "A plain set of questions for ministries and schools before a chatbot becomes a tutor: age, consent, accuracy, and who is accountable when the answer is wrong.",
      ),
      item(
        "oecd-computers",
        "Students, computers and learning",
        "https://www.oecd.org/en/publications/students-computers-and-learning_9789264239555-en.html",
        "OECD",
        "The older PISA finding still useful in a phone-ban debate: more devices do not, by themselves, mean more learning. What students do on the screen matters more than the count of screens.",
      ),
      item(
        "aser",
        "Annual Status of Education Report",
        "https://asercentre.org/",
        "ASER Centre",
        "A reminder of the learning levels many Indian classrooms are actually working with, before an AI tutor is asked to ‘personalise’ a lesson the child cannot yet read.",
      ),
      item(
        "world-bank-ed",
        "Education overview",
        "https://www.worldbank.org/en/topic/education",
        "World Bank",
        "How large systems are talking about technology and foundational learning together, which is the frame we wish more product pitches used.",
      ),
    ],
  },
  "report-cards-board-exams-year-end": {
    intro:
      "Report-card week produces more paper than clarity. These are the pieces we kept because they separate what a mark can tell a family from what it cannot. Tick an item after you have opened it. Clicking the headline only opens the source — it does not mark the row as read.",
    items: [
      item(
        "nep",
        "National Education Policy 2020",
        "https://www.education.gov.in/sites/upload_files/mhrd/files/NEP_Final_English_0.pdf",
        "Ministry of Education",
        "The policy’s own language on moving past a single high-stakes exam, useful when a school is explaining why a report card now carries more than a percentage.",
      ),
      item(
        "ncert",
        "National Council of Educational Research and Training",
        "https://ncert.nic.in/",
        "NCERT",
        "Where assessment frameworks and exemplar report language actually live, if a school wants words that match the syllabus it already teaches.",
      ),
      item(
        "pratham",
        "Pratham",
        "https://www.pratham.org/",
        "Pratham",
        "A practice-facing look at foundational learning, which is often invisible on a board-exam percentage and obvious in a child’s reading.",
      ),
      item(
        "unicef-ed",
        "UNICEF education",
        "https://www.unicef.org/education",
        "UNICEF",
        "How learning, not only attendance or a pass rate, is being counted — a useful contrast with a mark sheet that has one number on it.",
      ),
    ],
  },
  "teachers-time-training-gap": {
    intro:
      "Another workshop will not fix a timetable that leaves teachers no time to plan. This list is what we read on coaching, peer observation, and the hours that never appear on a training calendar. Mark an item read only with the checkbox.",
    items: [
      item(
        "oecd-edu",
        "OECD work on education",
        "https://www.oecd.org/en/topics/education.html",
        "OECD",
        "Comparative evidence on how much time teachers actually have to prepare, and why that time predicts classroom quality more reliably than a one-day course.",
      ),
      item(
        "world-bank-teachers",
        "Teachers and teaching",
        "https://www.worldbank.org/en/topic/teachers",
        "World Bank",
        "A system-level view of teacher support: coaching and in-school practice, not only certificates collected over the summer.",
      ),
      item(
        "unesco-teachers",
        "UNESCO on teachers",
        "https://www.unesco.org/en/teachers",
        "UNESCO",
        "Why the global teacher shortage is also a working-conditions story, which matches what Indian school leaders tell us about time.",
      ),
      item(
        "brookings",
        "Brookings education",
        "https://www.brookings.edu/topics/education/",
        "Brookings",
        "Shorter research explainers on professional learning that stays inside the school week instead of being added on top of it.",
      ),
    ],
  },
  "homework-sleep-after-school": {
    intro:
      "The after-school hours are where homework, tuition, screens and sleep fight for the same clock. We pulled four pieces that treat that fight as the subject, not as a failure of willpower. Open the source in a new tab, then tick it if you read it.",
    items: [
      item(
        "sleep",
        "Children and sleep",
        "https://www.sleepfoundation.org/children-and-sleep",
        "Sleep Foundation",
        "A clear account of how much sleep school-age children and teenagers need, and what late homework does to the next morning.",
      ),
      item(
        "edutopia-hw",
        "Homework",
        "https://www.edutopia.org/topic/homework",
        "Edutopia",
        "Classroom reporting on homework that is short, purposeful, and possible to finish — the opposite of a packet sent home to prove rigour.",
      ),
      item(
        "unicef-sleep",
        "UNICEF on children’s well-being",
        "https://www.unicef.org/health",
        "UNICEF",
        "A wider health frame for the evening squeeze: rest, play and food sit next to study, not underneath it.",
      ),
      item(
        "harvard",
        "Usable knowledge from the Harvard Graduate School of Education",
        "https://www.gse.harvard.edu/ideas",
        "Harvard GSE",
        "Short research briefings we return to when a ‘more homework’ policy is really a worry about falling behind.",
      ),
    ],
  },
  "mother-tongue-learning-to-read": {
    intro:
      "The language a child first learns to read in is not a minor timetable choice. These are the sources we used when we wrote about mother tongue, English, and the years when reading either takes hold or does not. The checkbox is the only thing that marks an item read.",
    items: [
      item(
        "unesco-lang",
        "Languages in education",
        "https://www.unesco.org/en/languages-education",
        "UNESCO",
        "The case for learning to read in a language the child understands, written for systems that work in more than one language — which is most of India.",
      ),
      item(
        "reading-rockets",
        "English language learners",
        "https://www.readingrockets.org/topics/english-language-learners",
        "Reading Rockets",
        "Practical reading routines for children who are adding English, without pretending the home language is a problem to be removed.",
      ),
      item(
        "aser-lang",
        "ASER Centre",
        "https://asercentre.org/",
        "ASER Centre",
        "What household surveys keep showing about early reading in Indian languages, which is the ground any English-medium debate has to stand on.",
      ),
      item(
        "nep-lang",
        "National Education Policy 2020",
        "https://www.education.gov.in/sites/upload_files/mhrd/files/NEP_Final_English_0.pdf",
        "Ministry of Education",
        "The policy’s section on home language and the medium of instruction, worth reading beside what a school’s admission brochure actually promises.",
      ),
    ],
  },
  "tuition-what-parents-pay-for": {
    intro:
      "Tuition is so normal in many Indian cities that it stops looking like a choice. This list is what we read when we asked what families are paying for, and what the school day was supposed to have covered. Tick a row after you read it, not when you open it.",
    items: [
      item(
        "pratham-tuition",
        "Pratham",
        "https://www.pratham.org/",
        "Pratham",
        "Evidence from outside the tuition centre: what children can read and do arithmetic, which is the outcome extra classes claim to buy.",
      ),
      item(
        "aser-tuition",
        "ASER Centre reports",
        "https://asercentre.org/",
        "ASER Centre",
        "Household data on paid classes, useful when a percentage of the class ‘goes for tuition’ is treated as proof that the school is failing — or that it is not.",
      ),
      item(
        "world-bank-tuition",
        "World Bank education",
        "https://www.worldbank.org/en/topic/education",
        "World Bank",
        "How other systems talk about private tutoring and the school hours it quietly replaces.",
      ),
      item(
        "nep-tuition",
        "National Education Policy 2020",
        "https://www.education.gov.in/sites/upload_files/mhrd/files/NEP_Final_English_0.pdf",
        "Ministry of Education",
        "What the policy expects schools to teach well enough that coaching is not the real syllabus.",
      ),
    ],
  },
  "play-preschool-starting-early": {
    intro:
      "Pre-school is under pressure to look like Grade 1, only earlier. The pieces below are why we still treat play, talk and pretend as the work of those years. Open any headline in a new tab. Use the box beside it when you are done.",
    items: [
      item(
        "naeyc",
        "Principles of child development and learning",
        "https://www.naeyc.org/resources/position-statements/dap/principles",
        "NAEYC",
        "A clear statement that play is how young children learn, not a break from learning — the sentence we wish more pre-school brochures led with.",
      ),
      item(
        "unicef-early",
        "Early childhood education",
        "https://www.unicef.org/education/early-childhood-education",
        "UNICEF",
        "What the early years need from adults: language, care and play, before worksheets and letter drills.",
      ),
      item(
        "unesco-ece",
        "Early childhood care and education",
        "https://www.unesco.org/en/early-childhood-education",
        "UNESCO",
        "How governments are being asked to protect early childhood as its own stage, not as a waiting room for primary school.",
      ),
      item(
        "harvard-play",
        "Ideas from the Harvard Graduate School of Education",
        "https://www.gse.harvard.edu/ideas",
        "Harvard GSE",
        "Short pieces on play and executive function that we hand to anyone who thinks blocks are what children do after the real lesson.",
      ),
    ],
  },
  "principals-leading-change": {
    intro:
      "A new practice fails in the corridor, not in the circular. These are the readings we kept on how school leaders bring teachers with them — and how staff meetings undo a good idea by the following Monday. The checkbox records that you read the piece. The headline only opens it.",
    items: [
      item(
        "oecd-lead",
        "OECD education",
        "https://www.oecd.org/en/topics/education.html",
        "OECD",
        "Evidence on school leadership as a working relationship with teachers, not a stack of observations filed for compliance.",
      ),
      item(
        "unesco-lead",
        "UNESCO on teachers and school leadership",
        "https://www.unesco.org/en/teachers",
        "UNESCO",
        "Why instructional leadership shows up in the timetable — time to plan together — or it does not show up at all.",
      ),
      item(
        "world-bank-lead",
        "World Bank on teachers",
        "https://www.worldbank.org/en/topic/teachers",
        "World Bank",
        "System notes on coaching and head-teacher support that match the ‘one more programme’ fatigue we hear from principals.",
      ),
      item(
        "sampark",
        "Sampark Foundation",
        "https://www.samparkfoundation.org/",
        "Sampark Foundation",
        "The organisation behind Unstructured, and the classroom work these leadership pieces are written back toward.",
      ),
    ],
  },
};

export function getReadingListContent(
  articleId: string,
  fallbackIntro: string,
  fromArticle?: ReadingListItem[],
): ReadingListContent {
  const seeded = READING_LISTS[articleId];
  const items = fromArticle?.length ? fromArticle : seeded?.items || [];
  return {
    intro: seeded?.intro || fallbackIntro,
    items,
  };
}

export function readingListSearchBlob(articleId: string): string {
  const list = READING_LISTS[articleId];
  if (!list) return "";
  return [
    list.intro,
    ...list.items.flatMap((item) => [item.headline, item.source, item.description]),
  ].join(" ");
}
