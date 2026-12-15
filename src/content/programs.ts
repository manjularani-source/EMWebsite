export type Program = {
  slug: string;
  name: string;
  minAge: number;
  maxAge: number;
  /** Value of the CRM's Programme list. Changing one breaks enquiry mapping. */
  crmCode: string;
  short: string;
  text: string;
  focus: string[];
  photo: string;
};

export const ages = (p: Pick<Program, "minAge" | "maxAge">) => `${p.minAge}–${p.maxAge}`;

export const programs: Program[] = [
  {
    "slug": "playgroup",
    "name": "Playgroup",
    "minAge": 2,
    "maxAge": 3,
    "crmCode": "PLAYGROUP",
    "short": "A gentle start to group life through sensory play, movement, music and simple routines.",
    "text": "A warm, gentle introduction to group life, through sensory play, movement, music and simple routines in a safe, nurturing setting.",
    "focus": [
      "Structured play",
      "Pre-reading",
      "Number sense",
      "Art and craft",
      "Physical coordination",
      "Playing with others"
    ],
    "photo": "Toddlers in sensory play"
  },
  {
    "slug": "nursery",
    "name": "Nursery",
    "minAge": 3,
    "maxAge": 4,
    "crmCode": "NURSERY",
    "short": "Language, early concepts, social skills and the confidence to explore independently.",
    "text": "A rich, playful environment where children build language, early concepts, social skills and the confidence to explore independently.",
    "focus": [
      "Phonics foundation",
      "Early writing",
      "Mathematical thinking",
      "Collaborative projects",
      "Self-care"
    ],
    "photo": "Nursery children with picture books"
  },
  {
    "slug": "pp1",
    "name": "PP1 (LKG)",
    "minAge": 4,
    "maxAge": 5,
    "crmCode": "LKG",
    "short": "Phonics, early numeracy, creativity, communication and independent thinking.",
    "text": "A structured yet joyful programme strengthening phonics, early numeracy, creativity, communication and independent thinking.",
    "focus": [
      "Literacy development",
      "Mathematical operations",
      "Science exploration",
      "Creative writing",
      "Social studies"
    ],
    "photo": "A PP1 child writing or sorting"
  },
  {
    "slug": "pp2",
    "name": "PP2 (UKG)",
    "minAge": 5,
    "maxAge": 6,
    "crmCode": "UKG",
    "short": "School readiness in literacy, numeracy, expression and emotional confidence.",
    "text": "School-readiness experiences that build literacy, numeracy, expression, emotional confidence and a genuine love of learning.",
    "focus": [
      "School readiness",
      "Reading fluency",
      "Numeracy and reasoning",
      "Critical thinking",
      "Project-based learning"
    ],
    "photo": "PP2 children working on a project"
  },
  {
    "slug": "grade-1",
    "name": "Grade 1",
    "minAge": 6,
    "maxAge": 7,
    "crmCode": "GRADE_1",
    "short": "Deeper reading, writing and critical thinking as children move into primary school.",
    "text": "Bridging early learning and primary school, with deeper reading, writing and critical thinking taught with care and confidence.",
    "focus": [
      "Reading",
      "Writing",
      "Critical thinking"
    ],
    "photo": "Grade 1 children reading"
  },
  {
    "slug": "grade-2",
    "name": "Grade 2",
    "minAge": 7,
    "maxAge": 8,
    "crmCode": "GRADE_2",
    "short": "Deeper academic work alongside character, creativity and a passion for learning.",
    "text": "Deeper academic engagement paired with ongoing character development, creativity and a passion for learning.",
    "focus": [
      "Academic depth",
      "Character development",
      "Creativity"
    ],
    "photo": "Grade 2 children in discussion"
  }
];

/** Sections that wait for the school's own content. */
export const awaited = [
  {
    "title": "Learning objectives",
    "text": "What children should know or be able to do by the end of the year"
  },
  {
    "title": "Activities",
    "text": "Five or six examples from this class"
  },
  {
    "title": "Milestones",
    "text": "What parents can expect to notice"
  },
  {
    "title": "A typical day",
    "text": "The timetable for this class"
  }
];
