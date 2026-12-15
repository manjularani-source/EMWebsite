"""Builds the inner design-draft pages. Header, footer and WhatsApp chooser come from homepage.html.
Run: python design/build.py"""
import os, re
from html import escape

D = os.path.dirname(os.path.abspath(__file__))
home = open(os.path.join(D, "homepage.html"), encoding="utf-8").read()
TOP = home[home.index("<!DOCTYPE"):home.index('<main id="top">')]
END = home[home.index("</main>"):]
MAP = "https://www.google.com/maps?cid=15465454987569501080"


def page(name, title, body):
    top = re.sub(r"<title>.*?</title>", f"<title>{escape(title)}: design draft</title>", TOP)
    top = top.replace('href="#top"', 'href="homepage.html"')
    with open(os.path.join(D, name), "w", encoding="utf-8", newline="\n") as f:
        f.write(top + '<main id="top">\n' + body.strip() + "\n" + END)


def hero(h1, text, photo, acts="", kicker=""):
    k = f'<p class="age-big">{kicker}</p>' if kicker else ""
    return f'''<div class="hero inner"><div class="wrap"><div>{k}<h1>{h1}</h1><p>{text}</p><div class="acts">{acts}</div></div>
<div class="scene"><div class="photo big"><span><b>Photo needed</b>{photo}</span></div></div></div></div>'''


def btn(label, href, kind="fill"):
    return f'<a class="btn {kind}" href="{href}">{label}</a>'


def invite(h2="Come and see for yourself", text="Meet the team, see the classrooms and ask us anything.", href="admissions.html#enquire"):
    return f'''<section class="visit"><div class="wrap closing"><div><h2>{h2}</h2><p class="lead">{text}</p></div>{btn("Book a School Visit", href, "light")}</div></section>'''


# ---------------------------------------------------------------- Curriculum
SMART = [
    ("Word Smart", "Linguistic", "Stories, phonics, rich vocabulary and conversation", "Phonics and rhymes, then picture books and guided reading"),
    ("Number Smart", "Logical-Math", "Patterns, sorting, counting and problem-solving", "Counting and number play"),
    ("Music Smart", "Musical", "Songs, rhythm, rhyme and sound exploration", "Rhythm, rhyme and instruments in music and movement"),
    ("Body Smart", "Bodily-Kinaesthetic", "Dance, yoga, movement and motor activities", "Dance, and hands-on tasks such as pouring and threading"),
    ("Art Smart", "Spatial", "Drawing, art, craft and visual thinking", "Creative projects in the art corner"),
    ("Nature Smart", "Naturalistic", "Gardening, observing nature and outdoor exploration", "Nature and science in discovery time"),
    ("People Smart", "Interpersonal", "Group activities, sharing, empathy and collaboration", "Sharing news and listening to friends in circle time"),
    ("Self Smart", "Intrapersonal", "Self-awareness, reflection, emotions and confidence", "Choosing a favourite moment in the goodbye circle"),
]
cards = "".join(f'''<details class="card"{' open' if i == 0 else ''}><summary><h3>{n}</h3><span>{f}</span></summary><dl><dt>What children do</dt><dd>{a}</dd><dt>Where you'll see it</dt><dd>{w}</dd></dl></details>''' for i, (n, f, a, w) in enumerate(SMART))
WAYS = [
    ("Learning through play", "Structured, guided and free play are woven into each day. As children play, they experiment, negotiate, imagine and create."),
    ("Themes that connect", "Themes such as My Family or Water Wonders bring language, maths, science, art and social learning together."),
    ("Circle time", "The day's gathering builds community, routine and language as children share, listen, discuss and sing."),
    ("Learning corners", "Dedicated spaces for reading, art, science exploration, dramatic play, building and sensory activities."),
    ("Teaching that adapts", "Teachers adjust pace, content and style to meet each child at their level."),
    ("Watching, not testing", "Teachers observe and record milestones, interests and growth. No tests or grades in the early years."),
    ("Phonics and storytelling", "Songs, rhymes, stories and conversation build vocabulary, listening and early reading."),
    ("Home languages and English", "Telugu or Hindi forms the foundation, with English for wider communication."),
]
page("curriculum.html", "Our curriculum", hero(
    "Every child is smart <span>in their own way</span>",
    "Our curriculum is inspired by Dr. Howard Gardner's Multiple Intelligences framework. It gives each child many ways to learn, and many chances to shine.",
    "Children working on different activities in one classroom", btn("Book a School Visit", "admissions.html#enquire") + btn("See our programs", "programs.html", "ghost")) + f'''
<section><div class="wrap"><h2>The eight intelligences</h2>
<p class="lead">We plan activities across all eight through the week. Open each one to see what it looks like in school.</p>
<div class="cards">{cards}</div></div></section>
<section class="care"><div class="wrap two"><div><h2>Feelings come first</h2>
<p class="lead">Social Emotional Learning runs through the whole day. Children practise understanding their feelings, caring about others and making friends.</p></div>
<ul><li>Empathy and friendship</li><li>Self-regulation and resilience</li><li>Communication and cooperation</li><li>Positive reinforcement, never punishment</li></ul></div></section>
<section><div class="wrap"><h2>The whole child, growing together</h2>
<dl class="rows"><div><dt>Social and emotional</dt><dd>Empathy, self-regulation, communication and friendships</dd></div>
<div><dt>Physical</dt><dd>Fine and gross motor skills, body awareness and health habits</dd></div>
<div><dt>Cognitive</dt><dd>Critical thinking, problem-solving, pre-literacy and numeracy</dd></div>
<div><dt>Creative arts</dt><dd>Expression through music, art, drama and movement</dd></div>
<div><dt>Language</dt><dd>Mother tongue foundation, English exposure and storytelling</dd></div></dl></div></section>
<section class="warm"><div class="wrap"><h2>How we teach</h2>
<div class="ways">{"".join(f"<div><h3>{a}</h3><p>{b}</p></div>" for a, b in WAYS)}</div></div></section>''' + invite("See it in a real classroom", "The best way to understand how we teach is to watch it happen."))

# ---------------------------------------------------------------- Programs
PROG = [
    ("playgroup", "Playgroup", "2–3", "PLAYGROUP", "A warm, gentle introduction to group life, through sensory play, movement, music and simple routines in a safe, nurturing setting.",
     ["Structured play", "Pre-reading", "Number sense", "Art and craft", "Physical coordination", "Playing with others"], "Toddlers in sensory play"),
    ("nursery", "Nursery", "3–4", "NURSERY", "A rich, playful environment where children build language, early concepts, social skills and the confidence to explore independently.",
     ["Phonics foundation", "Early writing", "Mathematical thinking", "Collaborative projects", "Self-care"], "Nursery children with picture books"),
    ("pp1", "PP1 (LKG)", "4–5", "LKG", "A structured yet joyful programme strengthening phonics, early numeracy, creativity, communication and independent thinking.",
     ["Literacy development", "Mathematical operations", "Science exploration", "Creative writing", "Social studies"], "A PP1 child writing or sorting"),
    ("pp2", "PP2 (UKG)", "5–6", "UKG", "School-readiness experiences that build literacy, numeracy, expression, emotional confidence and a genuine love of learning.",
     ["School readiness", "Reading fluency", "Numeracy and reasoning", "Critical thinking", "Project-based learning"], "PP2 children working on a project"),
    ("grade-1", "Grade 1", "6–7", "GRADE_1", "Bridging early learning and primary school, with deeper reading, writing and critical thinking taught with care and confidence.",
     ["Reading", "Writing", "Critical thinking"], "Grade 1 children reading"),
    ("grade-2", "Grade 2", "7–8", "GRADE_2", "Deeper academic engagement paired with ongoing character development, creativity and a passion for learning.",
     ["Academic depth", "Character development", "Creativity"], "Grade 2 children in discussion"),
]
WAIT = [("Learning objectives", "What children should know or be able to do by the end of the year"), ("Activities", "Five or six examples from this class"),
        ("Milestones", "What parents can expect to notice"), ("A typical day", "The timetable for this class")]
for i, (slug, name, age, code, text, focus, photo) in enumerate(PROG):
    prev, nxt = PROG[i - 1] if i else None, PROG[i + 1] if i + 1 < len(PROG) else None
    link = f"admissions.html?program={code}#enquire"
    page(slug + ".html", name, hero(name, text, photo, btn(f"Enquire about {name}", link) + btn("How we teach", "curriculum.html", "ghost"), f"Ages {age}") + f'''
<section><div class="wrap two top"><div><h2>What we focus on</h2><p class="lead">Every class also takes part in activities across the <a href="curriculum.html">eight intelligences</a>.</p></div>
<ul class="focus">{"".join(f"<li>{x}</li>" for x in focus)}</ul></div></section>
<section class="warm"><div class="wrap"><h2>Inside {name}</h2><div class="waiting">{"".join(f"<div><b>{a}: your content needed</b>{b}</div>" for a, b in WAIT)}</div></div></section>
<section><div class="wrap"><div class="care-line"><div><h2>Need care after class?</h2><p>Daycare is open till 8 PM, Monday to Friday.</p></div>{btn("See daycare", "daycare.html", "ghost")}</div>
<nav class="steps-nav" aria-label="Other classes">{f'<a href="{prev[0]}.html"><span>Previous class</span>{prev[1]}</a>' if prev else "<i></i>"}{f'<a class="next" href="{nxt[0]}.html"><span>Next class</span>{nxt[1]}</a>' if nxt else ""}</nav></div></section>''' + invite(href=link))

rows = "".join(f'<a href="{s}.html"><span class="age">{a}<i>years</i></span><h3>{n}</h3><p>{t}</p></a>' for s, n, a, c, t, f, p in PROG)
page("programs.html", "Our programs", hero("The right start <span>at every age</span>", "From a gentle first day in Playgroup to confident learning in Grade 2, each class builds on the one before.",
    "Children from different classes together", btn("Book a School Visit", "admissions.html#enquire")) + f'''
<section class="warm"><div class="wrap"><h2>Find your child's class</h2><div class="ages">{rows}</div></div></section>
<section class="care"><div class="wrap closing"><div><h2>Daycare till 8 PM</h2><p class="lead">Monday to Friday, in the same caring environment as school.</p></div>{btn("See daycare", "daycare.html")}</div></section>
<section><div class="wrap"><h2>Enrichment</h2><p class="lead">Extra ways to explore what your child loves. Message us to ask what is running now.</p>
<dl class="rows"><div><dt>Music and rhythm</dt><dd>Vocal training, rhythm instruments and musical storytelling</dd></div><div><dt>Visual arts</dt><dd>Painting, clay modelling, collage and mixed media</dd></div>
<div><dt>Movement and dance</dt><dd>Folk, classical and creative movement</dd></div><div><dt>Yoga and mindfulness</dt><dd>Age-appropriate breathing, stretching and calming techniques</dd></div>
<div><dt>STEM exploration</dt><dd>Simple experiments, nature observation and early coding concepts</dd></div><div><dt>Storytelling and drama</dt><dd>Puppetry, role play and theatrical storytelling</dd></div></dl>
<p><span class="tbc">To confirm: which of these run today</span></p><br><button class="btn ghost" data-wa>Ask on WhatsApp</button></div></section>''' + invite())

# ---------------------------------------------------------------- Daycare
DC = "admissions.html?program=DAYCARE#enquire"
page("daycare.html", "Daycare", hero("Daycare <span>till 8 PM</span>", "Monday to Friday. A safe, warm continuation of your child's day, with people and spaces they already know.",
    "Children settled and happy in the daycare space", btn("Ask about daycare", DC) + '<button class="btn ghost" data-wa>WhatsApp us</button>') + f'''
<section><div class="wrap"><h2>What their time here looks like</h2><div class="ways">
<div><h3>Supervised routines</h3><p>A steady rhythm to the day, with familiar adults nearby.</p></div>
<div><h3>Space to rest</h3><p>Quiet, cosy areas for rest and transition, especially for younger children.</p></div>
<div><h3>Things to do</h3><p>Creative activities and play that keep children happily engaged.</p></div>
<div><h3>Kind guidance</h3><p>Positive reinforcement and compassionate behaviour guidance at all times.</p></div></div></div></section>
<section class="care"><div class="wrap two"><div><h2>Safe and clean, all day</h2></div>
<ul><li>CCTV-monitored campus</li><li>Parent-verified entry</li><li>Rounded furniture and non-toxic materials</li><li>Child-sized washrooms, cleaned regularly</li></ul></div><div class="wrap"><span class="tbc">To confirm: all four of these are true today</span></div></section>
<section class="warm"><div class="wrap"><h2>Good to know</h2><div class="waiting">
<div><b>Meals: your answer needed</b>Are meals and snacks provided, or sent from home?</div><div><b>Ages: your answer needed</b>What is the youngest age accepted?</div>
<div><b>Updates: your answer needed</b>How do parents hear about their child's day?</div><div><b>Other children: your answer needed</b>Can children from other schools join?</div></div></div></section>''' + invite("Let's talk about your timings", "Tell us your working hours and we'll explain how daycare can fit.", DC))

# ---------------------------------------------------------------- Admissions
STEPS = [("Visit the school", "Take a guided tour, meet the team and see a class in session."), ("Fill in the application", "Give us basic details about your child and family."),
         ("Meet your child's educator", "A relaxed, play-based session. It's a gentle hello, not a test."), ("Join the parent orientation", "We explain the curriculum, policies and fees, and answer your questions."),
         ("Confirm the seat", "Submit the documents and pay the admission fee."), ("Settle in", "Meet the class teacher and get help preparing for a smooth first day.")]
DOCS = ["Birth certificate (photocopy)", "Passport-size photographs of your child (4 copies)", "Parent or guardian's proof of identity and address", "Medical and immunisation records", "Any special needs documents, if applicable, shared in confidence"]
FAQ = [("What ages do you take?", "Children from 2 to 8 years, from Playgroup to Grade 2."), ("What are the fees?", "Fees depend on the class and timings. Ask us for the current fee structure and we'll share it with you."),
       ("Is there daycare after school?", "Yes, till 8 PM, Monday to Friday."), ("Will my child be tested?", "No. The interaction is a relaxed play session that helps us get to know your child."),
       ("Where are you?", "HIG 98/E/1, Huda Layout, opposite Aparna Sarovar, Nallagandla, Hyderabad 500019. We open at 8 AM.")]


def field(id, label, control, hint="", opt=False):
    h = f'<small id="{id}-h">{hint}</small>' if hint else ""
    return f'<div class="field"><label for="{id}">{label}{" <i>(optional)</i>" if opt else ""}</label>{h}{control}<p class="err" id="{id}-e"></p></div>'


def inp(id, extra):
    return f'<input id="{id}" name="{id}" {extra}>'


opts = "".join(f'<option value="{c}" data-age="{a}">{n}, ages {a}</option>' for s, n, a, c, t, f, p in PROG)
FORM = f'''<form id="enquiry" novalidate>
<p class="progress" aria-live="polite"><b>Step 1 of 2</b> <span>You and your child</span></p>
<fieldset data-step="1"><legend class="sr">You and your child</legend>
{field("parent", "Your name", inp("parent", 'autocomplete="name" maxlength="150" required'))}
{field("phone", "Mobile number", inp("phone", 'type="tel" inputmode="tel" autocomplete="tel" maxlength="20" required aria-describedby="phone-h"'), "We'll call or WhatsApp you on this number")}
{field("email", "Email", inp("email", 'type="email" autocomplete="email" maxlength="200"'), opt=True)}
<div class="pair">{field("first", "Child's first name", inp("first", 'maxlength="100" autocomplete="off" required'))}{field("last", "Child's last name", inp("last", 'maxlength="100" autocomplete="off"'), opt=True)}</div>
{field("dob", "Child's date of birth", inp("dob", 'type="date" required'))}
<button type="button" class="btn fill" id="next">Continue</button></fieldset>
<fieldset data-step="2" hidden><legend class="sr">Admission details</legend>
{field("program", "Class", f'<select id="program" name="program" required><option value="">Choose a class</option>{opts}<option value="DAYCARE">Daycare</option></select><p class="note" id="age-note" role="status"></p>')}
{field("year", "Academic year", '<select id="year" name="year" required></select>')}
{field("visit", "Preferred visit date", inp("visit", 'type="date" aria-describedby="visit-h"'), "Monday to Saturday. We'll call to confirm a time", True)}
{field("message", "Anything you'd like us to know?", '<textarea id="message" name="message" rows="3" maxlength="500"></textarea>', opt=True)}
<div class="field"><label class="check"><input type="checkbox" id="consent" required> <span>I agree that ExtraMile Preschool may use these details to contact me about admissions by call, WhatsApp or email. I have read the privacy policy.</span></label><p class="err" id="consent-e"></p></div>
<div class="acts"><button class="btn fill">Send enquiry</button><button type="button" class="btn ghost" id="back">Back</button></div></fieldset></form>
<div id="result" tabindex="-1" hidden></div>'''
page("admissions.html", "Admissions", hero("Let's find <span>their place</span>", "Admissions are open from Playgroup to Grade 2. Start with a visit, and we'll guide you from there.",
    "A parent and child being welcomed at the entrance", btn("Book a School Visit", "#enquire") + btn("What to bring", "#documents", "ghost")) + f'''
<section class="warm" id="enquire"><div class="wrap two top"><div><h2>Book a visit or ask a question</h2><p class="lead">Tell us a little about your child.</p>
<p class="direct">Prefer to talk?<br><a href="tel:+919032918223">Call 90329 18223</a><br><button class="link" data-wa>Message us on WhatsApp</button></p></div>
<div class="formbox">{FORM}</div></div></section>
<section><div class="wrap"><h2>From first visit to first day</h2><ol class="journey">{"".join(f"<li><h3>{a}</h3><p>{b}</p></li>" for a, b in STEPS)}</ol></div></section>
<section class="care" id="documents"><div class="wrap two top"><div><h2>Documents to bring</h2><p class="lead">You'll need these when you confirm the seat, not for your first visit.</p></div><ul>{"".join(f"<li>{x}</li>" for x in DOCS)}</ul></div></section>
<section><div class="wrap"><h2>Questions parents ask</h2><div class="faq">{"".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in FAQ)}</div></div></section>''')
# ---------------------------------------------------------------- About
VALUES = [("Child-centredness", "Every decision is made with the child's best interest at heart."), ("Respect and inclusion", "Every child is welcomed, valued and celebrated for who they are."),
          ("Joy in learning", "We make learning a joyful, meaningful and memorable adventure."), ("Excellence and integrity", "We maintain the highest standards in everything we do."),
          ("Community and partnership", "We build strong partnerships with families as co-educators."), ("Continuous growth", "We grow as educators, always learning and improving.")]
page("about.html", "About ExtraMile", hero("We go the extra mile <span>so your child can</span>",
    "ExtraMile is a nurturing early learning space in Nallagandla, where children explore, express themselves and grow with confidence.",
    "Teachers and children together", btn("Book a School Visit", "admissions.html#enquire") + btn("How we teach", "curriculum.html", "ghost")) + f"""
<section><div class="wrap two top"><div><h2>Our story</h2></div><div><p class="lead">ExtraMile opened in 2013 with a simple belief: the preschool years should be filled with joy, safety, discovery and meaningful relationships.</p>
<br><p class="lead">We wanted a balanced space, free of academic pressure but never without purpose. A place where children could be curious and playful, and guided with care.</p></div></div></section>
<section class="care"><div class="wrap two top"><div><h2>Our vision</h2><p class="lead">To be the most loved and trusted early childhood institution, empowering every child to discover their potential, develop with joy, and grow into a confident, compassionate and creative individual.</p></div>
<div><h2>Our mission</h2><p class="lead">To provide a nurturing, stimulating and inclusive place where children develop intellectually, socially, emotionally and physically, through play-based learning, expert guidance and loving support.</p></div></div></section>
<section><div class="wrap founder"><div class="photo"><span><b>Photo needed</b>Portrait of the founder</span></div><div><h2>Meet our founder</h2><p class="contact-big">G V Manjula Rani</p><p>Founder and Director</p><br>
<p class="lead">A BITS Pilani alumna, Manjula Rani moved from a career in IT to early childhood education. Five years of managing a preschool franchise led to founding ExtraMile in 2013, driven by a passion for helping the whole child develop.</p>
<span class="tbc">To confirm: founder's wording and the order of these dates</span></div></div></section>
<section class="warm"><div class="wrap"><h2>What we value</h2><div class="ways">{"".join(f"<div><h3>{a}</h3><p>{b}</p></div>" for a, b in VALUES)}</div></div></section>
<section><div class="wrap"><h2>Our commitment to parents</h2><p class="lead">You are our partner, not just a parent. We listen, we share how your child is growing, and we guide with kindness and never with punishment.</p></div></section>""" + invite("Come and meet us", "Talk to the people who will care for your child."))

# ---------------------------------------------------------------- Campus
page("campus.html", "Our campus", hero("Every corner <span>invites curiosity</span>", "Quiet places to read, busy places to make things, and room to run. Come and see where your child will spend their day.",
    "School entrance or a bright classroom", btn("Book a School Visit", "admissions.html#enquire") + btn("Get directions", MAP, "ghost")) + f"""
<section><div class="wrap"><h2>Look around</h2><div class="shots">{"".join(f'<div class="photo"><span><b>Photo needed</b>{x}</span></div>' for x in ("Classroom with children at work", "Outdoor play", "Reading corner"))}</div></div></section>
<section class="warm"><div class="wrap"><h2>Spaces for every kind of learner</h2><dl class="rows">
<div><dt>Classrooms</dt><dd>Bright, airy rooms with child-height furniture, open shelves and walls that show children's work</dd></div>
<div><dt>Learning corners</dt><dd>Places for reading, art, science, dramatic play, building and sensory activities</dd></div>
<div><dt>Outdoor play</dt><dd>Space for running, climbing and discovering nature</dd></div>
<div><dt>Rest spaces</dt><dd>Quiet, cosy areas for younger children and daycare</dd></div></dl>
<span class="tbc">To confirm: these four, and whether you have an art studio, music room, STEM lab, library or hall</span></div></section>
<section class="care"><div class="wrap two top"><div><h2>Safe and clean</h2><p class="lead">Children learn best when they feel secure.</p></div>
<ul><li>CCTV-monitored campus</li><li>Children leave only with an authorised adult</li><li>Rounded furniture and non-toxic materials</li><li>Child-sized washrooms, cleaned regularly</li><li>Handwashing before meals and after play</li></ul></div>
<div class="wrap"><span class="tbc">To confirm: all five of these are true today</span></div></section>""" + invite())

# ---------------------------------------------------------------- Contact
page("contact.html", "Contact us", hero("Talk to us, <span>or drop in</span>", "We're opposite Aparna Sarovar in Nallagandla, and happy to answer any question.",
    "School front, as seen from the road", btn("Call 90329 18223", "tel:+919032918223") + '<button class="btn ghost" data-wa>WhatsApp us</button>') + f"""
<section><div class="wrap"><h2>Find us</h2><dl class="rows">
<div><dt>Address</dt><dd>HIG 98/E/1, Huda Layout, opposite Aparna Sarovar, Nallagandla, Hyderabad 500019<br><a target="_blank" rel="noopener" href="{MAP}">Get directions on Google Maps</a></dd></div>
<div><dt>Phone and WhatsApp</dt><dd><a href="tel:+919032918223">90329 18223</a></dd></div>
<div><dt>Email</dt><dd><a href="mailto:extramile.contact@gmail.com">extramile.contact@gmail.com</a></dd></div>
<div><dt>Opening time</dt><dd>From 8 AM</dd></div>
<div><dt>Daycare</dt><dd>Till 8 PM, Monday to Friday</dd></div></dl></div></section>""" + invite("Want to see the school?", "Send us a few details and we'll call to confirm a time."))
print("built", len(PROG) + 7, "pages")
