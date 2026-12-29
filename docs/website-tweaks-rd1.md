Website tweaks
Running list of changes to kyle-chu.vercel.app after the first build from the PRD. The PRD stays the source of truth: when a tweak changes a decision, update DESIGN.md (visual values), the matching PRD section, and the PRD feedback log in the same session.
How to log a tweak
Add a checkbox in the right section: Where (page and section) · Change (what should be different) · Why (what bothers you). Tick it when done and add a row to the done log. Work one section per session, smallest category first. Use Sonnet for categories 1 to 3 and Opus for 4 and 5.

1. Visual tweaks
   Tool: /impeccable critique on one section, then typeset, layout or clarify on that section only. After a fix you like, run /impeccable extract and update DESIGN.md. Avoid bolder, colorize, overdrive and shape unless you mean to reopen a locked decision.
   Global (type, color, spacing, motion, dark mode)
   [ ] Where: · Change: · Why:
   [x] Font: Update the heading Noto Serif and body IBM Plex font such that it is a little bit thicker. The current font is good, but just a little too thin
   [x] Cursor: Sometimes when I click stuff, the text cursor appears on text like the navigation bar words, pinpoint on the map, selected work cards, and outside of work cards. Fix this so this doesn’t happen
   Header and footer
   [ ] Where: · Change: · Why:
   [x] Footer: Adjust link text to just LinkedIn, Email, Github: the entire link text is too verbose
   [x] Header: Make the header/nav bar text slightly larger: It looks a little small relative to page text.
   [x] Footer: Add a “Last Updated: Month, Year”: Important to indicate to viewers when the site was last updated
   [ ]
   Home (hero, Now card, selected work)
   [ ] Where: · Change: · Why:
   [x] Hero: Make the hero statement stretch across the entire “Now” card from left to right: looks visually better when the content is aligned
   [x] Hero: Italicize the backend engineering and ai product/platform instead of underline. Keep the coloring
   [x] Hero: Make my name highlighted in some sort of way to stand out in the hero statement.
   [x] Now Card: Adjust the inside design of the rectangle to look like an “Unread” notification: If a vibe is an “unread” notification, viewers eyes are more drawn to it and will notice it more
   [x] Hero section: Enlarge my headshot, and remove the green accent. Leave the original coloring without animations: The green accent makes the headshot look odd. It is also too small
   [x] Hero: Make all words in the hero statement come in with the blur animation (currently backend engineering and applied ai are static): cleaner when the entire sentence animates in
   [x] Hero: Reword hero statement to “I’m Kyle Chu, a computer science student at Cornell interested in building reliable backend systems and AI products/platforms”: Im technically not building backend and applied AI currently
   [x] Selected work: Reword “Case Study” to “Project Breakdown”. Case study sounds too much like business.
   [x] Home follow-up · Let the Now status wrap naturally across the full card width
   [x] Home follow-up · Replaced the name highlight with Noto Serif Display Bold 700
   [x] Home follow-up · Removed the portrait link to About
   [x] Home follow-up · Kept both specialties in accent italics and removed their links
   Projects and case studies
   [ ] Where: · Change: · Why:
   [x] Projects page: rename case studies to project breakdown everywhere for reasons mentioned above
   [x] Projects: Replace “Source on Github” with just “Github”
   [x] Case Study: Animate the scroll down when jumping to a lower subheading
   Experience (timeline, reflections, education, coursework, skills)
   [ ] Where: · Change: · Why:
   [x] Timeline: Add company logos in a non-visually cluttering yet visible location: Adding logos help recruiters recognize companies faster
   [x] Education: Add logo of Cornell University next to the text for same reasons as company logos
   [x] Coursework: Make each of the coursework tags open a overlay modal near the tag with the exact course number, title, and description
   [x] Information here: {
   short_name: "Data Structures",
   course: {
   number: "CS 2110",
   title: "Object-Oriented Programming and Data Structures",
   description: "Intermediate programming in a high-level language and introduction to computer science. Topics include object-oriented programming (classes, objects, subclasses, types), graphical user interfaces, algorithm analysis (asymptotic complexity, big \"O\" notation), recursion, testing, program correctness (loop invariants), searching/sorting, data structures (lists, trees, stacks, queues, heaps, search trees, hash tables, graphs), graph algorithms. Java is the principal programming language."
   }
   },
   {
   short_name: "Analysis of Algorithms",
   course: {
   number: "CS 4820",
   title: "Introduction to Analysis of Algorithms",
   description: "Develops techniques used in the design and analysis of algorithms, with an emphasis on problems arising in computing applications. Example applications are drawn from systems and networks, artificial intelligence, computer vision, data mining, and computational biology. This course covers four major algorithm design techniques (greedy algorithms, divide-and-conquer, dynamic programming, and network flow), undecidability and NP-completeness, and algorithmic techniques for intractable problems (including identification of structured special cases , approximation algorithms, local search heuristics, and online algorithms)."
   }
   },
   {
   short_name: "Machine Learning",
   course: {
   number: "CS 3780",
   title: "Introduction to Machine Learning",
   description: "The course provides an introduction to machine learning, focusing on supervised learning and its theoretical foundations. Topics include regularized linear models, boosting, kernels, deep networks, generative models, online learning, and ethical questions arising in ML applications."
   }
   },
   {
   short_name: "Artificial Intelligence",
   course: {
   number: "CS 3700",
   title: "Foundations of AI Reasoning and Decision-Making",
   description: "Introduction to major topics in artificial intelligence, including heuristic search, game-playing, knowledge representation and reasoning, planning, probabilistic inference, sequential decision-making and reinforcement learning."
   }
   },
   {
   short_name: "Operating Systems",
   course: {
   number: "CS 4410",
   title: "Operating Systems",
   description: "Introduction to the design of systems programs, with emphasis on multiprogrammed operating systems. Topics include concurrency, synchronization, deadlocks, memory management, protection, input-output methods, networking, file systems and security. The impact of network and distributed computing environments on operating systems is also discussed."
   }
   },
   {
   short_name: "Systems Programming",
   course: {
   number: "CS 3410",
   title: "Computer System Organization and Programming",
   description: "Introduction to computer organization, systems programming and the hardware/ software interface. Topics include instruction sets, computer arithmetic, datapath design, data formats, addressing modes, memory hierarchies including caches and virtual memory, I/O devices, bus-based I/O systems, and multicore architectures. Students learn assembly language programming and design a pipelined RISC processor."
   }
   },
   {
   short_name: "Computer Vision",
   course: {
   number: "CS 4670",
   title: "Introduction to Computer Vision",
   description: "An in-depth introduction to computer vision. The goal of computer vision is to compute properties of our world-the 3D shape of an environment, the motion of objects, the names of people or things-through analysis of digital images or videos. The course covers a range of topics, including 3D reconstruction, image segmentation, object recognition, and vision algorithms fro the Internet, as well as key algorithmic, optimization, and machine learning techniques, such as graph cuts, non-linear least squares, and deep learning. This course emphasizes hands-on experience with computer vision, and several large programming projects."
   }
   },
   {
   short_name: "Data Science",
   course: {
   number: "ECE 2720",
   title: "Data Science for Engineers",
   description: "An introduction to data science for engineers. The data science workflow: acquisition and cleansing, exploration and modeling, prediction and decision making, visualization and presentation. Tools for data science including numerical optimization, the Discrete Fourier Transform, Principal Component Analysis, and probability with a focus on statistical inference and correlation methods. Techniques for different steps in the workflow including outlier detection, filtering, regression, classification, and techniques for avoiding overfitting. Methods for combining domain-agnostic data analysis tools with the types of domain-specific knowledge that are common in engineering. Ethical considerations. Optional topics include classification via neural networks, outlier detection, and Markov chains. Programming projects in Python."
   }
   },
   {
   short_name: "Functional Programming",
   course: {
   number: "CS 3110",
   title: "Data Structures and Functional Programming",
   description: "Advanced programming course that emphasizes functional programming techniques and data structures. Programming topics include recursive and higher-order procedures, models of programming language evaluation and compilation, type systems, and polymorphism. Data structures and algorithms covered include graph algorithms, balanced trees, memory heaps, and garbage collection. Also covers techniques for analyzing program performance and correctness."
   }
   },
   {
   short_name: "Computer Networks",
   course: {
   number: "CS 4450",
   title: "Introduction to Computer Networks",
   description: "This course introduces the basic architectural and design principles of computer networking including the design of communication protocols, congestion control, routing and switching, Internet, data center networks and wireless networks."
   }
   },
   {
   short_name: "Discrete Structures",
   course: {
   number: "CS 2800",
   title: "Discrete Structures",
   description: "Covers the mathematics that underlies most of computer science. Topics include mathematical induction; logical proof; propositional and predicate calculus; combinatorics and discrete mathematics; some basic elements of basic probability theory; basic number theory; sets, functions, and relations; graphs; and finite-state machines. These topics are discussed in the context of applications to many areas of computer science, such as the RSA cryptosystem and web searching."
   }
   },
   {
   short_name: "Robotics",
   course: {
   number: "CS 4750",
   title: "Foundations of Robotics",
   description: "Robotics is interdisciplinary and draws inspiration from many different fields towards solving a variety of tasks in real-world environments using physical systems. This course is a challenging introduction to basic computational concepts used broadly in robotics. By the end of this course, students should have a fundamental understanding of how the different sub-fields of robotics such as kinematics, state-estimation, motion planning, and controls come together to develop intelligent behaviors in physical robotic systems. The mathematical basis of each area will be emphasized, and concepts will be motivated using common robotics applications. Students will be evaluated using a mixture of theoretical and programming exercises throughout the semester."
   }
   },
   {
   short_name: "Text Mining",
   course: {
   number: "INFO 3350",
   title: "Text Mining History and Literature",
   description: "The class will introduce methods for computer-assisted analysis of historical and literary text collections. It will cover corpus curation, representing text as data, building statistical models from text, and interpreting quantitative results. The class will also reflect on how computational methods fit with existing practices in the humanities, and how we can use models as complements to our own interpretations. Following the course, students will be able to assist faculty in quantitative and computational humanities scholarship."
   }
   },
   {
   short_name: "Deep Learning",
   course: {
   number: "CS 4782",
   title: "Introduction to Deep Learning",
   description: "This class is an introductory course to deep learning. It covers the fundamental principles behind training and inference of deep networks, the specific architecture design choices applicable for different data modalities, discriminative and generative settings, and the ethical and societal implications of such models."
   }
   },
   {
   short_name: "Qualitative User Research/Design",
   course: {
   number: "INFO 4400",
   title: "Qualitative User Research and Design Methods",
   description: "This upper-level course provides an in-depth understanding of and experience with advanced concepts and techniques for researching, ideating, critiquing, designing, prototyping, and evaluating interactive technologies intended for people to use and incorporate in their lives. The course focuses on advanced user research and design methods."
   }
   },
   {
   short_name: "Distributed Computing Principles",
   course: {
   number: "CS 5414",
   title: "Distributed Computing Principles",
   description: "Studies the abstractions and algorithms that constitute the foundations for implementing concurrent and distributed computing, with emphasis on supporting fault-tolerance. Topics vary to reflect advances in the field but typically include global state snapshots, causality and clocks (logical and physical), agreement and consensus, primary-backup and state-machine replication, quorums, and gossip. Students undertake a substantial software project to put these ideas into practice. Many students obtain additional project credit by co-registering in CS 4999 or CS 5999."
   }
   },
   [x] Skills: Turn skills into tags too rather than comma separated list. Decide whether we should use the same rectangle tags as coursework, or something different: a comma’d list is a little tough to read
   About (intro, map, gallery, hobby cards)
   [ ] Where: · Change: · Why:
   [x] Gallery: Replace the gallery with the depth carousel animation from react bits https://reactbits.dev/components/depth-carousel. You can recreate this effect with your own code.
   Contact
   [ ] Where: · Change: · Why:
   [x] Beneath Contact header: Add a short sentence “Feel free to reach out and connect with me on any platform!”
2. Copy edits
   Tool: ask directly; no skill needed. Update the PRD Content drafts tab to match.
   [ ] Where: · Change: · Why:
   [x] Experiences page, under CS4670: Update skills to use Python, NumPy, OpenCV, and SciPy. Remove PyTorch
3. Small features (one page)
   Tool: grill-me, then implement.
   [ ] Where: · Feature: · Why:
   [x] Instead of the resume button on home page and navigation bar opening a new tab with my resume, I want it to open a new page in my website with the resume embedded. Then also provide a button to open in a new tab or download it. This keeps the viewer on the website so they are more likely to come back
4. Decisions still open
   [x] Recruiter task test with 4 people before launch (pass: 3 of 4 clear every task) - Skip the human recruiter task tests. Instead, use fresh claude AI agents with chrome capabilities to act as the recruiters
   Done log
   Date Where Change Updated DESIGN.md / PRD?
   2026-12-17 · Global · Body text Plex Sans 400 → 450 (added @fontsource-variable/ibm-plex-sans; same download size); headings Noto Serif Display 400 → Medium 500 · DESIGN.md typography + PRD type table, feedback log
   2026-12-17 · Global · Buttons, header links, featured cards, map pins and closed hobby cards no longer take a text caret or selection on click; prose still does · DESIGN.md Components (no PRD decision changed)
   2026-12-17 · Footer · Links read LinkedIn, Email, GitHub · DESIGN.md Layout + PRD footer row, page specs, feedback log
   2026-12-17 · Header · Nav text 14 px → 16 px; buttons and small controls stay 14 px under a new button size · DESIGN.md nav/button tokens + PRD nav item row, feedback log
   2026-12-17 · Footer · “Last updated: Month Year” at bottom left, from the build date (New York time) · DESIGN.md Layout + PRD footer row, feedback log
   2026-12-17 · Home / Hero · Aligned the heading and Now card in one column · DESIGN.md + PRD and feedback log
   2026-12-17 · Home / Hero · Styled specialty links in accent italics with underlines on hover and focus · DESIGN.md + PRD and feedback log
   2026-12-17 · Home / Hero · Highlighted Kyle Chu with the accent wash · DESIGN.md + PRD and feedback log
   2026-12-17 · Home / Now card · Added a static dot and a light accent tint · DESIGN.md + PRD and feedback log
   2026-12-17 · Home / Portrait · Used a full-color still at 192 px on desktop and 128 px on phones · DESIGN.md + PRD and feedback log
   2026-12-17 · Home / Hero · Revealed all 18 words, including links, at 50 ms intervals · DESIGN.md + PRD and feedback log
   2026-12-17 · Home / Hero · Reworded the statement to describe interests accurately · PRD and feedback log
   2026-12-17 · Home / Selected work · Renamed the Home links to Project Breakdown · PRD and feedback log
   2026-12-17 · Home · Let the Now status wrap naturally across the full card width · DESIGN.md + PRD and feedback log
   2026-12-17 · Home · Replaced the name highlight with Noto Serif Display Bold 700 · DESIGN.md + PRD and feedback log
   2026-12-17 · Home · Removed the portrait link to About · DESIGN.md + PRD and feedback log
   2026-12-17 · Home · Kept both specialties in accent italics and removed their links · DESIGN.md + PRD and feedback log
   2026-12-17 · Projects · Renamed the featured section, card links and navigation to use project breakdown terminology · DESIGN.md + PRD and feedback log
   2026-12-17 · Projects · Shortened repository labels to GitHub across shared cards, Other projects and individual breakdowns · DESIGN.md + PRD and feedback log
   2026-12-17 · Projects · Enabled smooth contents navigation with instant jumps for reduced motion · DESIGN.md + PRD and feedback log
   2026-12-17 · Experience · Placed organization logos beside the five role headings at 64 px on desktop and 52 px on phones · DESIGN.md + PRD and feedback log
   2026-12-17 · Experience · Added the Cornell seal next to the degree · DESIGN.md + PRD and feedback log
   2026-12-17 · Experience · Opened all 16 course descriptions in keyboard-accessible dialogs, including the supplied CS 5414 text · DESIGN.md + PRD and feedback log
   2026-12-17 · Experience · Grouped 19 skills as neutral tags, visually distinct from interactive course buttons · DESIGN.md + PRD and feedback log
   2026-12-17 · About / Gallery · Added a depth carousel with preview selection, drag, keyboard and reduced motion. Preserved all 13 items and their captions · DESIGN.md + PRD and feedback log

   2026-12-18 · Contact · Added the invitation above the three links · DESIGN.md + PRD and feedback log
   2026-12-18 · Experience · Corrected the CS 4670 TA description and stack · PRD and feedback log
   2026-12-18 · Résumé · Home and site navigation open an embedded résumé with separate download and open actions · DESIGN.md + PRD and feedback log
   2026-12-18 · Recruiter review · Three of four independent Claude Opus sessions completed all seven tasks in Chrome · PRD and feedback log
   2026-12-21 · Round two P0 / Experience · AWS result is 91% recall at a 0% false positive rate; restored Nonlinear, Pi Delta Psi and iGEM figures · PRD fact ledger and feedback log
   2026-12-21 · Round two P0 / LoRA · Role credits the entire implementation; removed the repeated presenting line · PRD and feedback log
   2026-12-21 · Round two P0 / Projects · Corrected the Syllaparse stack; it stays in Other projects · PRD feedback log
   2026-12-21 · Round two / Résumé · Pointed the site at the renamed PDF · PRD and feedback log
   2026-12-21 · Round two / Experience · AWS 91% in plain words; iGEM Grand Jamboree and Nominee for Best Presentation · PRD and feedback log
   2026-12-21 · Round two / LoRA · Poster photo shown on the page instead of linked · DESIGN.md + PRD and feedback log
   2026-12-21 · Round two / Home and Projects · The whole featured card opens its breakdown · DESIGN.md + PRD feedback log
   2026-12-21 · Round two P1 #8 / Contact and About · Cut the invitation and the directions · PRD and feedback log
   2026-12-21 · Round two P1 #6 / Résumé · CS 4670 stack and domain now match the site · PRD feedback log
   2026-12-21 · Round two / LoRA · Cropped the poster photo and explained the RTE gap (no MNLI warm start) · PRD and feedback log
   2026-12-21 · Round two / LoRA · Moved the poster to the end; corrected the seeds line and added the shorter training · DESIGN.md + PRD and feedback log
   2026-12-21 · Round two / LoRA · Blurred the two NetIDs in the poster photo · PRD feedback log
   2026-12-21 · Round two #19 / Résumé · Stopped Chrome’s translate popup · PRD feedback log
   2026-12-21 · Round two P1 #6 / Statline · Reran the backtest: 3.006, so 3.01 stays · PRD fact ledger and feedback log
   2026-12-21 · Round two P1 #6 / Experience · Added CS 4320 Database Systems and the CS 4670 figures; updated the résumé PDF · PRD fact ledger and feedback log
   2026-12-21 · Round two P1 #7 / Projects · Explained MCP, LoRA, PPR and the GLUE tasks on the cards, descriptions and breakdowns · PRD feedback log and drafts
   2026-12-21 · Round two P1 #9 / About · Added a “+” to closed hobby cards · DESIGN.md components, PRD About spec and feedback log
   2026-12-21 · Round two P1 #10 / Home and Projects · Statline and LoRA cards open with their results chart · DESIGN.md components, PRD feedback log
   2026-12-21 · Round two P2 #15 / Statline · Decision is now calibrated ranges; results table closed by default; Limitations in the contents list (LoRA too) · PRD draft, layout spec and feedback log
   2026-12-21 · Round two P2 #18 / About · Beli link stays (Kyle) · PRD feedback log
   2026-12-21 · Round two P1 #11 / Experience · GPA 3.72 after the dates in the Education row · PRD fact ledger, draft and feedback log
   2026-12-21 · Round two P1 #12 / All pages · Link preview image on every page; Statline and LoRA images redrawn without unexplained acronyms · PRD Open Graph row and feedback log
   2026-12-21 · Round two P2 #13 / Home · Headshot compressed less, so it is crisp on 2× screens · PRD feedback log
   2026-12-21 · Round two P2 #16 / Statline and LoRA · Previous and Next appear once, as the label above the title · PRD layout spec and feedback log
   2026-12-21 · Round two P2 #17 / About · Map cropped tighter, with more room above Seattle · PRD About spec and feedback log
   2026-12-21 · Round two checks / About and Résumé · Tab leaves a map popover for the next pin; Lighthouse CI covers /resume · No design change
   2026-12-21 · Copy / Home and Projects · LoRA card line reworded (Kyle) · PRD draft and feedback log
   2026-12-21 · Launch / Résumé · The old résumé link (/Kyle_Chu_Resume.pdf) redirects to the new PDF · PRD feedback log
   2026-12-22 · Copy / Home · “View work” is now “View Projects”; LinkedIn and GitHub buttons added · PRD Home spec and feedback log
   2026-12-22 · Copy / Projects and breakdowns · Rewritten with the Stop Slop rules, then a humanizer pass; corrected the LoRA parameter-count note · PRD drafts, fact ledger and feedback log
   2026-12-24 · Copy / LoRA · Role line reworded by Kyle · PRD draft and feedback log
   2026-12-29 · Copy / LoRA · Problem, What I built, Decision and RTE limitation reworded by Kyle · PRD draft and feedback log

### Recruiter review · December 18, 2026

Four fresh Claude Opus sessions used separate Chrome profiles against the local production build. Each saw the first screen before receiving page text. The pass bar was three complete runs. Browser action times exclude inference, retries and reading time. This simulation measures task completion and browser response, not human reading speed.

| Session | Desktop PDF | Phone PDF | Keyboard PDF | Contact | All tasks  |
| ------- | ----------- | --------- | ------------ | ------- | ---------- |
| 1       | 124 ms      | 116 ms    | 122 ms       | Email   | Pass       |
| 2       | 125 ms      | 120 ms    | 111 ms       | Email   | Pass       |
| 3       | 120 ms      | 115 ms    | Partial      | Email   | Incomplete |
| 4       | 127 ms      | 189 ms    | 106 ms       | Email   | Pass       |

All four identified new-grad backend or applied AI roles, inferred a 2027 start from May graduation, found the AWS Just Walk Out work and 70% reduction in manual review, reported 0.24% for LoRA and named golf. Each found the contact route on desktop, phone and keyboard. The Chrome tool could follow links but could not press the phone Menu button, so the sessions used the footer. Session 3 could only verify the keyboard navigation and download separately. Direct Playwright checks passed for both phone menu links and the complete keyboard download at both viewport sizes.
