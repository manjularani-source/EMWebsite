/**
 * Copies the approved wording into a new content system. Run with `npm run content:setup`.
 * Safe to run again: it only fills pages that have never been saved, so it cannot undo anyone's edits.
 */
import config from "@payload-config";
import { getPayload, type GlobalSlug } from "payload";
import { values } from "../content/about";
import { documents, faqs, steps } from "../content/admissions";
import { articles } from "../content/articles";
import { intelligences, methods, morning } from "../content/curriculum";
import { programs } from "../content/programs";

const text = (items: readonly string[]) => items.map((t) => ({ text: t }));
const rows = (items: [string, string][]) => items.map(([title, t]) => ({ title, text: t }));

const glance = rows([
  ["Since 2013", "Led by our founder, G V Manjula Rani"], ["Ages 2 to 8", "Six classes, Playgroup to Grade 2"], ["From 18 months", "Daycare for little ones"],
  ["Till 8 PM", "Daycare, Monday to Friday"], ["In Nallagandla", "Opposite Aparna Sarovar"],
]);

const pages: [GlobalSlug, Record<string, unknown>][] = [
  ["contact", {
    phone: "90329 18223", whatsapp: "90329 18223", email: "extramile.contact@gmail.com",
    street: "HIG 98/E/1, Huda Layout, opposite Aparna Sarovar,", area: "Nallagandla, Hyderabad 500019",
    map: "https://www.google.com/maps?cid=15465454987569501080", opens: "8 AM", daycareCloses: "8 PM", daycareDays: "Monday to Friday",
  }],
  ["about", {
    hero: { title: "We go the extra mile", highlight: "so your child can", text: "ExtraMile is a nurturing early learning space in Nallagandla, where children explore, express themselves and grow with confidence." },
    story: { heading: "Our story", text: "ExtraMile opened in 2013 with a simple belief: the preschool years should be filled with joy, safety, discovery and meaningful relationships.\n\nWe wanted a balanced space, free of academic pressure but never without purpose. A place where children could be curious and playful, and guided with care." },
    vision: { heading: "Our vision", text: "To be the most loved and trusted early childhood institution, empowering every child to discover their potential, develop with joy, and grow into a confident, compassionate and creative individual." },
    mission: { heading: "Our mission", text: "To provide a nurturing, stimulating and inclusive place where children develop intellectually, socially, emotionally and physically, through play-based learning, expert guidance and loving support." },
    founder: {
      heading: "Meet our founder", name: "G V Manjula Rani", role: "Founder and Director",
      text: "A BITS Pilani alumna, Manjula Rani moved from a career in IT to early childhood education. Five years of managing a preschool franchise led to founding ExtraMile in 2013, driven by a passion for helping the whole child develop.",
    },
    values: { heading: "What we value", items: values },
    commitment: { heading: "Our commitment to parents", text: "You are our partner, not just a parent. We listen, we share how your child is growing, and we guide with kindness and never with punishment." },
    invite: { heading: "Come and meet us", text: "Talk to the people who will care for your child." },
    seo: { title: "About us", description: "The story, vision, values and founder of ExtraMile Preschool in Nallagandla, Hyderabad." },
  }],
  ["curriculum", {
    hero: { title: "Every child is smart", highlight: "in their own way", text: "Our curriculum is inspired by Dr. Howard Gardner's Multiple Intelligences framework. It gives each child many ways to learn, and many chances to shine." },
    smart: { heading: "The eight intelligences", text: "We plan activities across all eight through the week. Open each one to see what it looks like in school.", items: intelligences },
    feelings: {
      heading: "Feelings come first", text: "Social Emotional Learning runs through the whole day. Children practise understanding their feelings, caring about others and making friends.",
      points: text(["Empathy and friendship", "Self-regulation and resilience", "Communication and cooperation", "Positive reinforcement, never punishment"]),
    },
    growth: { heading: "The whole child, growing together", items: rows([
      ["Social and emotional", "Empathy, self-regulation, communication and friendships"],
      ["Physical", "Fine and gross motor skills, body awareness and health habits"],
      ["Cognitive", "Critical thinking, problem-solving, pre-literacy and numeracy"],
      ["Creative arts", "Expression through music, art, drama and movement"],
      ["Language", "Mother tongue foundation, English exposure and storytelling"],
    ]) },
    teaching: { heading: "How we teach", items: methods },
    invite: { heading: "See it in a real classroom", text: "The best way to understand how we teach is to watch it happen." },
    seo: { title: "Our curriculum", description: "How ExtraMile plans each week around eight intelligences, with play, themes, circle time and social emotional learning." },
  }],
  ["programs-page", {
    hero: { title: "The right start", highlight: "at every age", text: "From a gentle first day in Playgroup to confident learning in Grade 2, each class builds on the one before." },
    classes: { heading: "Find your child's class" },
    daycare: { heading: "Daycare till 8 PM", text: "Monday to Friday, in the same caring environment as school." },
    enrichment: { heading: "Enrichment", text: "Extra ways to explore what your child loves. Message us for days and timings.", items: rows([
      ["Music and rhythm", "Vocal training, rhythm instruments and musical storytelling"],
      ["Visual arts", "Painting, clay modelling, collage and mixed media"],
      ["Movement and dance", "Folk, classical and creative movement"],
      ["Yoga and mindfulness", "Age-appropriate breathing, stretching and calming techniques"],
      ["STEM exploration", "Simple experiments, nature observation and early coding concepts"],
      ["Storytelling and drama", "Puppetry, role play and theatrical storytelling"],
    ]) },
    invite: { heading: "Come and see for yourself", text: "Meet the team, see the classrooms and ask us anything." },
    seo: { title: "Our programs", description: "Playgroup, Nursery, PP1 (LKG), PP2 (UKG), Grade 1 and Grade 2 at ExtraMile Preschool, for children aged 2 to 8." },
  }],
  ["daycare", {
    hero: { title: "Daycare", highlight: "till 8 PM", text: "Monday to Friday. A safe, warm continuation of your child's day, with people and spaces they already know." },
    day: { heading: "What their time here looks like", items: rows([
      ["Supervised routines", "A steady rhythm to the day, with familiar adults nearby."],
      ["Space to rest", "Quiet, cosy areas for rest and transition, especially for younger children."],
      ["Things to do", "Creative activities and play that keep children happily engaged."],
      ["Kind guidance", "Positive reinforcement and compassionate behaviour guidance at all times."],
    ]) },
    safety: { heading: "Safe and clean, all day", points: text(["CCTV-monitored campus", "Parent-verified entry", "Rounded furniture and non-toxic materials", "Child-sized washrooms, cleaned regularly"]) },
    details: { heading: "Good to know", items: [
      { title: "Meals", question: "Are meals and snacks provided, or sent from home?", answer: "Please send meals and snacks from home." },
      { title: "Ages", question: "What is the youngest age accepted?", answer: "We welcome children from 18 months." },
      { title: "Updates", question: "How do parents hear about their child's day?", answer: "We share news in a parents' WhatsApp group, and send you updates about your own child's day." },
      { title: "Other schools", question: "Can children from other schools join?", answer: "Yes. Children from other schools can come to us after their school day." },
      { title: "Saturdays", question: "Is there daycare on Saturdays?", answer: "Saturday daycare is available on request. Please ask us in advance." },
    ] },
    invite: { heading: "Let's talk about your timings", text: "Tell us your working hours and we'll explain how daycare can fit." },
    seo: { title: "Daycare till 8 PM", description: "Daycare in Nallagandla for children from 18 months, open till 8 PM, Monday to Friday, in the same caring environment as ExtraMile Preschool." },
  }],
  ["campus", {
    hero: { title: "Every corner", highlight: "invites curiosity", text: "Quiet places to read, busy places to make things, and room to run. Come and see where your child will spend their day." },
    look: { heading: "Look around" },
    spaces: { heading: "Spaces for every kind of learner", items: rows([
      ["Classrooms", "Bright, airy rooms with child-height furniture, open shelves and walls that show children's work"],
      ["Learning corners", "Places for reading, art, science, dramatic play, building and sensory activities"],
      ["Outdoor play", "Space for running, climbing and discovering nature"],
      ["Rest spaces", "Quiet, cosy areas for younger children and daycare"],
      ["Art studio", "A place to paint, model and make"],
      ["Library", "Books to choose, share and enjoy"],
      ["Hall", "Room to gather and move together"],
    ]) },
    safety: {
      heading: "Safe and clean", text: "Children learn best when they feel secure.",
      points: text(["CCTV-monitored campus", "Children leave only with an authorised adult", "Rounded furniture and non-toxic materials", "Child-sized washrooms, cleaned regularly", "Handwashing before meals and after play"]),
    },
    invite: { heading: "Come and see for yourself", text: "Meet the team, see the classrooms and ask us anything." },
    seo: { title: "Our campus", description: "Classrooms, learning corners, outdoor play and safety at ExtraMile Preschool's Nallagandla campus." },
  }],
  ["admissions", {
    hero: { title: "Let's find", highlight: "their place", text: "Admissions are open from Playgroup to Grade 2. Start with a visit, and we'll guide you from there." },
    enquire: { heading: "Book a visit or ask a question", text: "Tell us a little about your child." },
    journey: { heading: "From first visit to first day", steps },
    documents: { heading: "Documents to bring", text: "You'll need these when you confirm the seat, not for your first visit.", items: text(documents) },
    questions: { heading: "Questions parents ask", items: faqs },
    seo: { title: "Admissions", description: "Book a school visit, see the six admission steps and the documents you need for ExtraMile Preschool, Nallagandla." },
  }],
  ["contact-page", {
    hero: { title: "Talk to us,", highlight: "or drop in", text: "We're opposite Aparna Sarovar in Nallagandla, and happy to answer any question." },
    find: { heading: "Find us" },
    invite: { heading: "Want to see the school?", text: "Send us a few details and we'll call to confirm a time." },
    seo: { title: "Contact us", description: "Call, WhatsApp or visit ExtraMile Preschool, opposite Aparna Sarovar, Nallagandla, Hyderabad 500019." },
  }],
  // Last on purpose: a saved homepage marks the first setup as finished.
  ["home", {
    hero: { title: "Where every child learns", highlight: "their own way", text: "Discover a preschool where curiosity, creativity, communication and confidence come together." },
    facts: glance,
    smart: { heading: "Eight ways to be smart", text: "Some children learn best through words and stories. Others need movement, music, art or nature. Our classrooms are inspired by Dr. Howard Gardner's Multiple Intelligences framework, so there is a way in for every child." },
    classes: { heading: "A place for every age", text: "One school from first steps into group life to confident early primary learning." },
    daycare: {
      heading: "Daycare that feels like the rest of their day", text: "Open till 8 PM, Monday to Friday. A safe, warm continuation of school, in the same caring environment.",
      points: text(["Supervised routines", "Quiet, cosy spaces to rest", "Creative activities"]),
    },
    morning: { heading: "A morning at ExtraMile", items: morning },
    spaces: { heading: "See where they'll spend their day" },
    parents: { heading: "What parents say" },
    visit: { heading: "Come and see for yourself", steps: rows([
      ["Visit the school", "See the space and meet the team."],
      ["Meet your child's educator", "A relaxed conversation about your child's needs and personality."],
      ["Secure your child's seat", "Our team guides you through the process."],
    ]) },
    seo: { title: "ExtraMile Preschool and Daycare in Nallagandla, Hyderabad", description: "A Multiple Intelligences inspired preschool in Nallagandla, Hyderabad. Playgroup to Grade 2, with daycare till 8 PM, Monday to Friday." },
  }],
];

// Both parents agreed to these appearing online (confirmed by the school on 16 December 2026).
const testimonials = [
  { name: "Ashok Reddivari", text: "Extra Mile school provides nurturing and stimulating environment. The play based learning approach encourages exploration and creativity. Teachers and the staff at Extra Mile always go the extra mile. We're really happy with the school and have no concerns. Thanks for the support throughout the year!" },
  { name: "Nirlipta Parida", text: "We love ExtraMile Preschool, where our son started Nursery at 2.5 years. We chose it for its excellent staff-to-student ratio, safe environment, and positive reviews. The engaging activities and caring teachers have significantly improved our son. We highly recommend ExtraMile Preschool to other parents." },
];

const payload = await getPayload({ config });
const context = { setup: true };
const saved = async (slug: GlobalSlug) => (await payload.countGlobalVersions({ global: slug })).totalDocs > 0;

if (!(await saved("home"))) {
  const create = async (collection: "classes" | "testimonials" | "announcements", entries: Record<string, unknown>[], key: string) => {
    for (const entry of entries) {
      // Skips entries left by a first setup that was interrupted.
      const { totalDocs } = await payload.count({ collection, where: { [key]: { equals: entry[key] } } });
      if (!totalDocs) await payload.create({ collection, data: { ...entry, _status: "published" } as never, context });
    }
  };
  await create("classes", programs.map((p, i) => ({ ...p, focus: text(p.focus), order: (i + 1) * 10 })), "slug");
  await create("testimonials", testimonials.map((t, i) => ({ ...t, relation: "ExtraMile parent", permissionOnFile: true, order: (i + 1) * 10 })), "name");
  await create("announcements", [{ text: "Admissions are open.", linkText: "Book a school visit", linkTo: "/admissions#enquire" }], "text");
}
let filled = 0;
for (const [slug, data] of pages) {
  if (await saved(slug)) continue;
  await payload.updateGlobal({ slug, data: { ...data, _status: "published" } as never, context });
  filled++;
}

// Once only, and remembered, so an article that the school deletes never comes back.
const BLOG = "setup:first-articles";
if (!(await payload.kv.has(BLOG))) {
  const start = Date.now();
  for (const [i, article] of articles.entries()) {
    const { totalDocs } = await payload.count({ collection: "articles", where: { slug: { equals: article.slug } } });
    // A second apart, so they keep this order.
    if (!totalDocs) await payload.create({ collection: "articles", data: { ...article, date: new Date(start - i * 1000).toISOString(), _status: "published" }, context });
  }
  await payload.kv.set(BLOG, { at: new Date().toISOString() });
  filled++;
}

// Also once only: a website set up before this gets the newer facts and questions. Anything the school changed itself is kept.
const NEWER = "setup:glance-and-questions";
if (!(await payload.kv.has(NEWER))) {
  const home = await payload.findGlobal({ slug: "home", depth: 0, draft: true });
  if (home._status === "published" && home.facts?.map((f) => f.title).join() === "Ages 2 to 8,All 8 intelligences,Daycare till 8 PM,In Nallagandla") {
    await payload.updateGlobal({ slug: "home", data: { facts: glance, _status: "published" }, context });
    filled++;
  }
  const admissions = await payload.findGlobal({ slug: "admissions", depth: 0, draft: true });
  const asked = admissions.questions.items ?? [];
  const missing = faqs.filter((f) => !asked.some((a) => a.question === f.question));
  if (admissions._status === "published" && missing.length) {
    await payload.updateGlobal({ slug: "admissions", data: { questions: { ...admissions.questions, items: [...asked, ...missing] }, _status: "published" }, context });
    filled++;
  }
  await payload.kv.set(NEWER, { at: new Date().toISOString() });
}
console.log(filled ? `Content ready: ${filled} parts filled in.` : "Content already set up. Nothing was changed.");
process.exit(0);
