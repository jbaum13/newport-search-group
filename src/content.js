// ============================================================================
// Newport Search Group — Single Source of Truth
// ----------------------------------------------------------------------------
// Every page's copy and structure lives here. The static-site generator
// (build.js) renders this to HTML, and the Wix export (build.js --wix) renders
// the same data to paste-ready Markdown. Edit copy here, in ONE place.
//
// Section model: each page is an array of section objects with a `type`.
// Supported types: hero, intro, cards, list, split, stats, logos, faq,
//                  cta, form, breadcrumbHero, richText.
// ============================================================================

const site = {
  name: "Newport Search Group",
  legalName: "Newport Search Group LLC", // registered entity — used in footer copyright and legal pages
  category: "AI-Native Recruiting Platform",
  tagline: "Human Connection. Agentic Execution.",
  domain: "newportsg.com",
  // Newport's public slug in Spott (Settings → Workspace → General → URL). build.js
  // reads open roles from Spott's job board at build time (src/jobs-feed.js);
  // every Apply button opens that role's page on the board, which has the form.
  spottSlug: "newport-search-group",
  email: "hello@newportsg.com", // display address shown on the contact page
  // The NDA offered on /nda, under src/assets/. The build stops if the file is missing, so the page can
  // never ship with a dead Download button.
  ndaFile: "docs/newport-buyer-nda.pdf",
  ndaUpdated: "Last updated: December 4, 2026", // shown above the steps; change it when the PDF is replaced
  emailTo: "jason@newportsg.com", // where the "Email" link actually routes
  // Where every "Schedule a Consultation" button goes. Today that is the request form, opened on the
  // consultation intent, so the request is captured and tracked. When a real booking page exists
  // (Calendly, Google Calendar, the Harbor), put its https:// URL here and every button follows.
  schedulingUrl: "/contact?intent=consultation",
  phone: "1-415-539-8167",
  positioning:
    "Newport Search Group is an AI-native recruiting platform. A coordinated system of specialized AI agents runs every search end to end — sourcing, market mapping, engagement, and intelligence — around the clock, while experienced recruiters own the judgment, the relationships, and the close. Not a staffing agency with AI bolted on: recruiting built AI-native, so you get the speed and coverage of automation with the trust of a human team.",
};

// ---------------------------------------------------------------------------
// The Newport agents — the faces of the agentic platform.
// Duke and Scout work the search; Finn (candidate-facing) and Beacon (the AI
// orchestrator, employer-facing) are
// the agents wired into the website itself (see src/agent-core.js, AGENTS.md).
// The portraits in src/assets/ are the studio portraits from the Newport Brand
// Book (assets/Agents), byte for byte. Each is shown whole on its own light
// ground: never cut one out, recolour it or redraw it. `ground` is the colour
// at the portrait's edge, so the card behind it meets the picture without a seam.
// ---------------------------------------------------------------------------
const agents = [
  {
    name: "Duke",
    role: "Chief Talent Retriever",
    side: "Human Relationships",
    accent: "gold",
    img: "duke.jpg",
    ground: "#edebee",
    imgAlt: "Duke, the Newport Search Group golden retriever agent",
    tagline: "Builds trust. Creates connections.",
    mission: "Retrieve the talent others cannot reach.",
    ability: "Follows overlooked signals to exceptional people.",
    signature: "Consider it retrieved.",
  },
  {
    name: "Scout",
    role: "The Newport Navigator",
    side: "Agentic Execution",
    accent: "blue",
    img: "scout.jpg",
    ground: "#ecebec",
    imgAlt: "Scout, the Newport Search Group navigator seal agent",
    tagline: "Finds signal. Delivers results.",
    mission: "Navigate complex talent markets to find the people others miss.",
    ability: "Turns overlooked signals into clear paths to exceptional talent.",
    signature: "I'll find the way.",
  },
  {
    name: "Finn",
    role: "Candidate Experience Agent",
    side: "Candidate Experience",
    accent: "blue",
    img: "finn.webp",
    ground: "#e7e9ee",
    imgAlt: "Finn, the Newport Search Group dolphin agent",
    tagline: "Guides candidates. Knows when to hand off.",
    mission: "Make every candidate feel guided, never processed.",
    ability: "Reads the current and steers people to the right next step.",
    signature: "Let's find your next move.",
  },
  {
    name: "Beacon",
    role: "AI Orchestrator",
    side: "Agentic Orchestration",
    accent: "gold",
    img: "beacon.jpg",
    ground: "#f7f2f2",
    imgAlt: "Beacon, the Newport Search Group lighthouse agent",
    tagline: "Coordinates the agents. Keeps every search in sync.",
    mission: "Coordinate Duke, Scout, and Finn so every search runs as one system.",
    ability: "Directs the right agent to the right work at the right moment.",
    signature: "Everything, working as one.",
  },
];

// ---------------------------------------------------------------------------
// Navigation (header). `children` renders a dropdown.
// ---------------------------------------------------------------------------
// No "Home" item: the logo is the home link, on every page.
const nav = [
  {
    label: "Platform",
    route: "/agentic-platform",
    children: [
      { label: "Overview", route: "/agentic-platform" },
      { label: "Meet the Agents", route: "/agentic-platform/meet-the-agents" },
    ],
  },
  {
    label: "Services",
    route: "/staffing-solutions",
    children: [
      { label: "Overview", route: "/staffing-solutions" },
      { label: "Direct Hire", route: "/staffing-solutions/direct-hire" },
      { label: "Contract Staffing", route: "/staffing-solutions/contract-staffing" },
      { label: "RPO", route: "/staffing-solutions/rpo" },
      { label: "Executive Search", route: "/staffing-solutions/executive-search" },
    ],
  },
  { label: "Staffing Industry", route: "/staffing-industry" },
  {
    label: "Industries",
    route: "/industries",
    children: [
      { label: "Overview", route: "/industries" },
      { label: "Cybersecurity & Identity", route: "/industries/cybersecurity" },
      { label: "Advanced Energy", route: "/industries/energy" },
      { label: "Aerospace & Defense", route: "/industries/aerospace-defense" },
      { label: "Manufacturing", route: "/industries/manufacturing" },
      { label: "Technology", route: "/industries/technology" },
      { label: "Staffing & Recruiting", route: "/industries/staffing" },
    ],
  },
  { label: "Jobs", route: "/jobs" },
  { label: "Resources", route: "/resources" },
  { label: "Contact", route: "/contact", cta: true },
];

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------
const footer = {
  tagline: site.tagline,
  blurb:
    "An AI-native recruiting platform pairing a coordinated system of AI agents with experienced search professionals.",
  columns: [
    {
      title: "Company",
      links: [
        { label: "About", route: "/about" },
        { label: "Platform", route: "/agentic-platform" },
        { label: "Meet the Agents", route: "/agentic-platform/meet-the-agents" },
        { label: "Contact", route: "/contact" },
        // Timecard portal — separate Next.js app on Vercel. DISABLED 2026-07-13:
        // the deployment at newport-timecard.vercel.app returns
        // DEPLOYMENT_NOT_FOUND. Re-enable with the working URL once redeployed.
        // { label: "Portal", route: "https://newport-timecard.vercel.app" },
      ],
    },
    {
      title: "Services",
      links: [
        { label: "Direct Hire", route: "/staffing-solutions/direct-hire" },
        { label: "Contract Staffing", route: "/staffing-solutions/contract-staffing" },
        { label: "RPO", route: "/staffing-solutions/rpo" },
        { label: "Executive Search", route: "/staffing-solutions/executive-search" },
      ],
    },
    {
      title: "Industries",
      links: [
        { label: "Cybersecurity", route: "/industries/cybersecurity" },
        { label: "Energy", route: "/industries/energy" },
        { label: "Aerospace & Defense", route: "/industries/aerospace-defense" },
        { label: "Manufacturing", route: "/industries/manufacturing" },
        { label: "Technology", route: "/industries/technology" },
        { label: "Staffing", route: "/industries/staffing" },
      ],
    },
    {
      title: "Staffing Industry",
      links: [
        { label: "Recruiters", route: "/staffing-industry#recruiting" },
        { label: "Sales Leaders", route: "/staffing-industry#sales" },
        { label: "Executives", route: "/staffing-industry#leadership" },
        { label: "Offshore Recruiting", route: "/staffing-industry#offshore" },
        { label: "M&A Support", route: "/staffing-industry#ma" },
      ],
    },
  ],
  // Compliance links shown in the footer bottom bar on every page.
  legal: [
    { label: "Privacy Policy", route: "/privacy-policy" },
    { label: "SMS Terms & Conditions", route: "/sms-terms" },
    { label: "NDA", route: "/nda" },
  ],
};

// ---------------------------------------------------------------------------
// Pages — each: { route, title, description (SEO meta), sections: [...] }
// ---------------------------------------------------------------------------
const pages = [
  // ===================== HOME =====================
  {
    route: "/",
    title: "Newport Search Group | AI-Native Recruiting Platform",
    description:
      "Newport Search Group is an AI-native recruiting platform — a coordinated system of AI agents paired with experienced recruiters for faster searches and better hires.",
    sections: [
      {
        type: "hero",
        eyebrow: "The AI-Native Recruiting Platform",
        headline: "Reach the talent others miss.",
        sub: "Newport's AI agents search the whole market around the clock. Experienced recruiters own the judgment, the relationships, and the close. You meet people you could not reach alone, brought to you by a recruiter you can trust.",
        primary: { label: "Schedule a Consultation", route: site.schedulingUrl },
        secondary: { label: "Request Talent", route: "/contact?intent=talent" },
        stats: [
          { value: "24/7", label: "Continuous sourcing" },
          { value: "4 agents", label: "Coordinated on every search" },
          { value: "100%", label: "Human-led closing" },
        ],
      },
      {
        // Three doors: each audience gets its own way in, straight under the hero.
        type: "cards",
        id: "start",
        eyebrow: "Start Here",
        headline: "Three ways to work with Newport",
        cards: [
          { icon: "direct-hire", title: "For employers", body: "One critical hire, a project team, or a leadership search. Direct hire, contract staffing, RPO, and executive search.", route: "/staffing-solutions", cta: "Find your hiring model" },
          { icon: "staffing", title: "For staffing firms", body: "We recruit recruiters. Recruiting, sales, and leadership talent for staffing and search firms, plus offshore teams and agentic transformation.", route: "/staffing-industry", cta: "Build your firm's team" },
          { icon: "jobs", title: "For candidates", body: "See the roles we are filling now. Ask Finn about any of them, and reach a recruiter when you want a person.", route: "/jobs", cta: "See open roles" },
        ],
      },
      {
        type: "intro",
        eyebrow: "What AI-Native Means",
        headline: "Recruiters set the strategy. The platform does the work that never sleeps.",
        body: "Traditional recruiting is capped by human bandwidth — one recruiter can only source, screen, and follow up with so many people in a day. An AI-native platform removes that ceiling. Newport's agents run sourcing, market mapping, candidate engagement, and intelligence workflows continuously, then hand qualified, contextualized candidates to our recruiters. You get the speed and coverage of automation with the judgment and trust of an experienced human team.",
        cta: { label: "Explore the platform", route: "/agentic-platform" },
      },
      {
        type: "characters",
        center: true,
        compact: true, // one short row here; the full cards live on /agentic-platform/meet-the-agents
        eyebrow: "Meet the Agents",
        headline: "Say hello to the Newport agents",
        body: "Behind every Newport search is a team, and each of them has one job. Duke builds the human relationships. Scout navigates the market. Finn looks after candidates. Beacon orchestrates the three of them, so every search runs as one system.",
        characters: agents,
        unity: "Four sides. One mission. Together, they navigate what others miss.",
        cta: { label: "Meet the Agents", route: "/agentic-platform/meet-the-agents" },
      },
      {
        // Trust strip — swap these for real client logos/names when available
        type: "logos",
        label: "Placing critical talent across",
        items: ["Cybersecurity & Identity", "Advanced Energy", "Aerospace & Defense", "Manufacturing", "Technology", "Staffing & Recruiting"],
      },
      {
        type: "cards",
        eyebrow: "Staffing Solutions",
        headline: "Hiring models built for how you actually scale",
        cards: [
          { icon: "direct-hire", title: "Direct Hire", body: "Permanent placement across technical, operational, commercial, and executive functions.", route: "/staffing-solutions/direct-hire" },
          { icon: "contract", title: "Contract Staffing", body: "Flexible workforce solutions that let you scale quickly while keeping operational control.", route: "/staffing-solutions/contract-staffing" },
          { icon: "rpo", title: "RPO", body: "Embedded recruiting teams powered by an AI-native platform and senior recruiting leadership.", route: "/staffing-solutions/rpo" },
          { icon: "executive", title: "Executive Search", body: "Retained search for the leaders who define the next chapter of your company.", route: "/staffing-solutions/executive-search" },
        ],
      },
      {
        type: "split",
        eyebrow: "Staffing Industry Solutions",
        headline: "We Recruit Recruiters",
        body: "Staffing firms, search firms, RPO providers, MSPs, and workforce solutions companies come to us to build their own recruiting, sales, and leadership teams — and to modernize how they operate with an AI-native platform.",
        bullets: [
          "Recruiting, sales & leadership talent for staffing firms",
          "Offshore recruiting team buildouts",
          "Agentic recruiting transformation",
          "Corporate development & staffing M&A support",
        ],
        cta: { label: "Explore Staffing Industry Solutions", route: "/staffing-industry" },
      },
      {
        type: "cards",
        eyebrow: "Industries Served",
        headline: "Deep specialization where talent is scarce",
        cards: [
          { icon: "cyber", title: "Cybersecurity & Identity", body: "IAM, PAM, CIAM, cloud and application security, GRC.", route: "/industries/cybersecurity" },
          { icon: "energy", title: "Advanced Energy", body: "Power generation, infrastructure, and energy innovation.", route: "/industries/energy" },
          { icon: "aerospace", title: "Aerospace & Defense", body: "Mission-driven technical, operational, and leadership talent.", route: "/industries/aerospace-defense" },
          { icon: "manufacturing", title: "Manufacturing", body: "Production, quality, engineering, supply chain, plant leadership.", route: "/industries/manufacturing" },
          { icon: "technology", title: "Technology", body: "Engineering, product, sales, and leadership for growth and enterprise.", route: "/industries/technology" },
          { icon: "staffing", title: "Staffing & Recruiting", body: "Talent for the firms that build other companies' teams.", route: "/industries/staffing" },
        ],
      },
      // TODO: Re-enable when a real client quote is available — the renderer
      // and styles are already live; just fill in quote/name/role and uncomment.
      // {
      //   type: "testimonial",
      //   quote: "…",
      //   name: "Client Name",
      //   role: "Title, Company",
      // },
      {
        type: "stats",
        eyebrow: "Why Newport",
        headline: "The advantages of automation, none of the cold-machine feeling",
        items: [
          { value: "Always on", label: "Agents source and engage candidates 24/7, across time zones." },
          { value: "Deeper intel", label: "Continuous market mapping means you see the whole talent landscape, not a slice." },
          { value: "Human-led", label: "Every relationship and every close is owned by an experienced recruiter." },
          { value: "Scalable", label: "Add capacity without adding headcount or sacrificing quality." },
        ],
      },
      {
        // BeaconHeroCTA — Beacon introduces himself on the homepage.
        type: "agentCta",
        agent: "beacon",
        tint: true,
        title: "Ask Beacon how your search runs",
        body: "Newport's AI orchestrator coordinates Duke, Scout, and Finn — ask how a search comes together, which hiring model fits, and where a market map would help.",
        cta: "Ask Beacon",
        seed: "Talent market insights",
      },
      {
        type: "cta",
        headline: "Let's build your team.",
        body: "Whether you need one critical hire, an entire project team, or recruiters for your staffing firm, Newport delivers talent solutions built for the future.",
        primary: { label: "Schedule a Consultation", route: site.schedulingUrl },
        secondary: { label: "Request Talent", route: "/contact?intent=talent" },
      },
    ],
  },

  // ===================== ABOUT =====================
  {
    route: "/about",
    title: "About | Newport Search Group",
    description:
      "Newport Search Group was founded on a belief: technology should make recruiters better, not replace them. Meet the AI-native recruiting platform.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "About",
        headline: "Built by recruiters. Powered by agents.",
        sub: "We were founded on a simple belief: technology should make recruiters better — not replace them.",
      },
      {
        type: "intro",
        eyebrow: "Our Story",
        headline: "Recruiting was overdue for a new operating model",
        body: "For decades, the limit on a search has been the same: how many people one recruiter can reach in a day. Newport Search Group was created to break that limit. We combine autonomous recruiting agents with experienced talent professionals to create a faster, smarter, and more relationship-driven hiring model — one where technology handles scale and humans handle trust.",
      },
      {
        type: "split",
        eyebrow: "Mission",
        headline: "Better hiring outcomes for everyone in the search",
        body: "Our mission is to make hiring faster and more human at the same time. Agents expand what's possible; recruiters make it meaningful. We measure ourselves on the quality of the people we place and the strength of the relationships we keep long after the search closes.",
        bullets: [
          "Speed without sacrificing fit",
          "Coverage of the entire market, not just the active candidates",
          "Relationships that outlast a single placement",
        ],
      },
      {
        type: "cards",
        eyebrow: "Leadership Philosophy",
        headline: "How we operate",
        cards: [
          { title: "Agents do the work that scales", body: "Sourcing, mapping, outreach, and research run continuously and tirelessly." },
          { title: "Recruiters do the work that matters", body: "Judgment, advocacy, negotiation, and relationships stay firmly human." },
          { title: "Clients see the whole picture", body: "Continuous market intelligence keeps every search transparent and informed." },
        ],
      },
      {
        type: "intro",
        eyebrow: "Why Human Relationships Still Matter",
        headline: "Automation finds people. Trust closes them.",
        body: "The best candidates are rarely looking, and they don't make career decisions because of a clever algorithm — they make them because someone they trust gave them honest counsel at the right moment. That's the part we will never automate. Our agents create the time and the intelligence; our recruiters spend it on the conversations that change careers.",
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== AGENTIC PLATFORM =====================
  {
    route: "/agentic-platform",
    title: "Platform | Newport Search Group",
    description:
      "The AI-native platform behind every Newport search — a coordinated system of agents handling talent discovery, market mapping, engagement, intelligence, and operations around the clock.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "The AI-Native Platform",
        headline: "The platform behind every search",
        sub: "Newport is AI-native: a coordinated system of specialized agents executes sourcing, market mapping, engagement, and intelligence continuously — so our recruiters can focus on judgment, relationships, and closing.",
        primary: { label: "Schedule a Consultation", route: site.schedulingUrl },
      },
      {
        type: "characters",
        center: true,
        eyebrow: "Meet the Agents",
        headline: "The four faces of your search",
        body: "Every Newport search is run by a team of agents who split the work the way it should be split — relationships, market navigation, candidate experience, and market intelligence.",
        characters: agents,
        unity: "Four sides. One mission. Together, they navigate what others miss.",
        cta: { label: "Meet the Agents", route: "/agentic-platform/meet-the-agents" },
      },
      {
        // The platform shown, not described: what each agent does at each stage,
        // and the decision a recruiter makes there. No timings: none are published.
        type: "steps",
        id: "how-a-search-runs",
        tint: true,
        eyebrow: "How a Search Runs",
        headline: "Agents do the legwork. A recruiter makes every call.",
        body: "Every Newport search moves through the same four stages. At each one, an agent does the work that rewards speed and coverage, and a recruiter makes the decision.",
        steps: [
          { title: "The brief", agent: "scout", agentDoes: "Turns your job description into a search profile and maps where the people who fit are working today.", recruiter: "Talks the role through with you and confirms the profile before the search starts." },
          { title: "The search", agent: "duke", agentDoes: "Works the whole market for people who match, scores each one against the profile, and builds the shortlist.", recruiter: "Reviews every name on it. Nobody reaches you on a score alone." },
          { title: "The outreach", agent: "finn", agentDoes: "Drafts the first message to each candidate and answers their questions about the role.", recruiter: "Approves every message before it goes out, and steps in the moment a candidate wants a person." },
          { title: "The decision", agent: "beacon", agentDoes: "Keeps the search in sync: who is at which stage, and what is waiting on whom.", recruiter: "Interviews the candidates, presents the people worth your time, and stays with you through offer and close." },
        ],
        note: "Agents find, draft, score and coordinate. Recruiters decide, approve and hire.",
      },
      {
        type: "cards",
        eyebrow: "Their Capabilities",
        headline: "What the agents actually do",
        cards: [
          { title: "Talent Discovery Agents", body: "Continuously source active and passive candidates across every channel, building living pipelines instead of one-time lists." },
          { title: "Market Mapping Agents", body: "Map entire companies, teams, and talent pools so you see the complete landscape — competitors, comp, and where the best people sit today." },
          { title: "Candidate Engagement Agents", body: "Initiate and nurture personalized outreach at scale, keeping passive candidates warm until the right moment and a recruiter takes over." },
          { title: "Talent Intelligence Agents", body: "Synthesize market data, compensation benchmarks, and competitor signals into briefings your team and your hiring managers can act on." },
          { title: "Recruiting Operations Agents", body: "Handle scheduling, status tracking, data hygiene, and reporting so nothing slips and everyone stays aligned." },
        ],
      },
      {
        type: "split",
        eyebrow: "The Model",
        headline: "Agents handle scale. Humans handle judgment.",
        body: "Every Newport search runs on a simple division of labor. The agents work the parts of recruiting that reward speed, repetition, and coverage. The recruiters work the parts that reward experience, empathy, and trust. You get both — without choosing between them.",
        bullets: [
          "Agents: source, map, engage, research, operate",
          "Recruiters: qualify, advise, advocate, negotiate, close",
          "You: a faster search with a human you actually trust",
        ],
      },
      {
        type: "stats",
        eyebrow: "Benefits",
        headline: "What an agentic workforce changes",
        items: [
          { value: "Faster", label: "Searches that start the moment you do — pipelines build overnight, not over weeks." },
          { value: "Visible", label: "Better talent visibility through continuous, complete market mapping." },
          { value: "Engaged", label: "Stronger passive-candidate engagement that keeps the best people in play." },
          { value: "Scalable", label: "Recruiting capacity that flexes up and down without rehiring." },
        ],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== MEET THE AGENTS =====================
  {
    route: "/agentic-platform/meet-the-agents",
    title: "Meet the Agents | Newport Search Group",
    description:
      "Duke, Scout, Finn, and Beacon are the agents behind every Newport search — building relationships, navigating the market, guiding candidates, and orchestrating the whole search. Human Connection. Agentic Execution.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Meet the Agents",
        headline: "Duke, Scout, Finn & Beacon",
        sub: "Human Connection. Agentic Execution. Four agents, one mission — to navigate what others miss, deliver the talent that changes companies, treat every candidate like a person, and tell you the truth about your market.",
        primary: { label: "Schedule a Consultation", route: site.schedulingUrl },
        secondary: { label: "See the platform", route: "/agentic-platform" },
      },
      {
        type: "characters",
        center: true,
        eyebrow: "The Team",
        headline: "One retrieves. One navigates. One guides. One conducts.",
        characters: agents,
        unity: "Four sides. One mission. Together, they navigate what others miss — and nobody gets lost along the way.",
      },
      {
        type: "split",
        eyebrow: "How They Work Together",
        headline: "Beacon conducts. Scout finds the way. Duke brings them home. Finn keeps you with us.",
        body: "Scout works the parts of recruiting that reward speed, coverage, and pattern-finding — mapping markets and surfacing the signals everyone else overlooks. Duke works the parts that reward trust — reaching the people others can't and building the relationships that actually close. Finn is the one candidates actually meet: he answers questions, points to the right role, and hands off to a recruiter the moment a human is the right answer. Beacon is the one employers meet first — the orchestrator that coordinates the other three so a search runs as a single system, with the discipline to say what Newport can verify and when to bring in a person. None of them works without the others.",
        bullets: [
          "Scout: navigate, map, surface signal, find the path",
          "Duke: reach, build trust, advocate, bring them home",
          "Finn: greet, guide, answer, hand off to a human",
          "Beacon: coordinate the agents, brief employers, bring in a person",
          "You: a faster search with a human you actually trust",
        ],
      },
      {
        type: "cards",
        eyebrow: "Their Capabilities",
        headline: "What they do behind the scenes",
        cards: [
          { title: "Talent Discovery", body: "Continuously source active and passive candidates across every channel, building living pipelines instead of one-time lists." },
          { title: "Market Mapping", body: "Map entire companies, teams, and talent pools so you see the complete landscape — competitors, comp, and where the best people sit today." },
          { title: "Candidate Engagement", body: "Initiate and nurture personalized outreach at scale, keeping passive candidates warm until the right moment and a recruiter takes over." },
          { title: "Talent Intelligence", body: "Synthesize market data, compensation benchmarks, and competitor signals into briefings your team and hiring managers can act on." },
          { title: "Recruiting Operations", body: "Handle scheduling, status tracking, data hygiene, and reporting so nothing slips and everyone stays aligned." },
        ],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== STAFFING SOLUTIONS OVERVIEW =====================
  {
    route: "/staffing-solutions",
    title: "Staffing Solutions | Newport Search Group",
    description:
      "Direct hire, contract staffing, RPO, and executive search — flexible hiring models powered by Newport's AI-native platform and human relationships.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Staffing Solutions",
        headline: "Flexible hiring models, one AI-native platform",
        sub: "However you need to hire — one critical leader, a project team, or an embedded recruiting function — Newport delivers it with the speed of agents and the judgment of experienced recruiters.",
      },
      {
        type: "cards",
        eyebrow: "Services",
        headline: "Choose the model that fits the moment",
        cards: [
          { title: "Direct Hire", body: "Permanent placement for high-growth companies across technical, operational, commercial, and executive functions.", route: "/staffing-solutions/direct-hire" },
          { title: "Contract Staffing", body: "Flexible workforce solutions to scale quickly while maintaining operational control.", route: "/staffing-solutions/contract-staffing" },
          { title: "RPO", body: "Embedded recruiting teams powered by an AI-native platform and recruiting leadership.", route: "/staffing-solutions/rpo" },
          { title: "Executive Search", body: "Retained search for the leaders who set strategy and culture.", route: "/staffing-solutions/executive-search" },
        ],
      },
      {
        // BeaconInsightCTA — employer services.
        type: "agentCta",
        agent: "beacon",
        title: "Not sure which model fits?",
        body: "Beacon can walk you through direct hire, contract, RPO and executive search against what you're actually trying to build.",
        cta: "Ask Beacon",
        seed: "Build a workforce strategy",
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== DIRECT HIRE =====================
  {
    route: "/staffing-solutions/direct-hire",
    title: "Direct Hire | Newport Search Group",
    description:
      "Permanent placement solutions for high-growth companies seeking exceptional talent across technical, operational, commercial, and executive functions.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Staffing Solutions / Direct Hire",
        headline: "Permanent placement, built for high-growth teams",
        sub: "Permanent placement solutions for companies seeking exceptional talent across technical, operational, commercial, and executive functions.",
        primary: { label: "Request Talent", route: "/contact?intent=talent" },
      },
      {
        type: "intro",
        eyebrow: "How it works",
        headline: "A complete market, surfaced in days",
        body: "Our discovery and mapping agents build a complete picture of the available talent — including the passive candidates who never apply — within days of kickoff. Your dedicated recruiter then qualifies, advises, and advocates through to offer and close. You get the coverage of a large team and the accountability of a single trusted partner.",
      },
      {
        type: "list",
        eyebrow: "Specialties",
        headline: "Functions we place",
        items: ["Engineering", "Manufacturing", "Operations", "Finance & Accounting", "Sales", "Cybersecurity", "Executive Leadership"],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== CONTRACT STAFFING =====================
  {
    route: "/staffing-solutions/contract-staffing",
    title: "Contract Staffing | Newport Search Group",
    description:
      "Flexible contract and contract-to-hire workforce solutions that help companies scale quickly while maintaining operational control.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Staffing Solutions / Contract Staffing",
        headline: "Scale your workforce without losing control",
        sub: "Flexible workforce solutions that help companies scale quickly while maintaining operational control.",
        primary: { label: "Request Talent", route: "/contact?intent=talent" },
      },
      {
        type: "intro",
        eyebrow: "How it works",
        headline: "Capacity when you need it, quality every time",
        body: "When timelines move faster than headcount approvals, contract staffing keeps your projects on track. Our agents keep a continuously refreshed bench of vetted talent, so we can mobilize contractors, project teams, or contract-to-hire candidates quickly — without compromising on the quality bar you'd hold for a permanent hire.",
      },
      {
        type: "list",
        eyebrow: "Solutions",
        headline: "Ways we deploy contract talent",
        items: ["Technical contractors", "Manufacturing workforce", "Project teams", "Contract-to-hire", "Specialized consultants"],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== RPO =====================
  {
    route: "/staffing-solutions/rpo",
    title: "RPO | Newport Search Group",
    description:
      "Recruitment Process Outsourcing — embedded recruiting teams powered by Newport's AI-native platform and experienced recruiting leadership.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Staffing Solutions / RPO",
        headline: "Your recruiting function, embedded and amplified",
        sub: "Embedded recruiting teams powered by an AI-native platform and experienced recruiting leadership.",
        primary: { label: "Schedule a Consultation", route: site.schedulingUrl },
      },
      {
        type: "intro",
        eyebrow: "How it works",
        headline: "An in-house team, without the in-house lead time",
        body: "Newport RPO drops a complete, agent-powered recruiting function into your organization. You get dedicated recruiters, offshore sourcing support, and continuous talent intelligence — operating as an extension of your team, reporting on the metrics you care about, and scaling with your hiring plan.",
      },
      {
        type: "list",
        eyebrow: "Capabilities",
        headline: "What's included",
        items: ["Dedicated recruiting teams", "Offshore recruiting support", "Sourcing operations", "Candidate engagement", "Talent intelligence reporting", "Hiring analytics"],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== EXECUTIVE SEARCH =====================
  {
    route: "/staffing-solutions/executive-search",
    title: "Executive Search | Newport Search Group",
    description:
      "Retained executive search for the leaders who define your company's next chapter — powered by agentic market mapping and senior recruiters.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Staffing Solutions / Executive Search",
        headline: "Find the leaders who define what's next",
        sub: "Retained search for the executives and senior leaders who set strategy, build teams, and shape culture.",
        primary: { label: "Schedule a Consultation", route: site.schedulingUrl },
      },
      {
        type: "intro",
        eyebrow: "How it works",
        headline: "Complete market mapping, discreet human outreach",
        body: "Executive searches are won on coverage and discretion. Our market mapping agents identify every credible leader in your space — including those no one else is talking to — while our senior recruiters manage confidential, high-touch outreach and assessment. The result is a shortlist built from the entire market, not just the names already on a competitor's list.",
      },
      {
        type: "list",
        eyebrow: "Mandates",
        headline: "Where we lead searches",
        items: ["C-Suite (CEO, COO, CRO, CFO, CISO)", "Vice Presidents & General Managers", "Functional Heads", "Board & Advisory", "Private Equity Portfolio Leadership"],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== STAFFING INDUSTRY =====================
  {
    route: "/staffing-industry",
    title: "Staffing Industry Solutions | We Recruit Recruiters",
    description:
      "Newport helps staffing firms, search firms, RPO and MSP providers build high-performing recruiting, sales, and leadership teams. We recruit recruiters.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Staffing Industry Solutions",
        headline: "We Recruit Recruiters",
        sub: "Newport Search Group helps staffing firms, search firms, RPO providers, MSP organizations, and workforce solutions companies build high-performing recruiting, sales, and leadership teams — and modernize how they operate.",
        primary: { label: "Build Your Team", route: "/contact?intent=talent" },
      },
      {
        type: "intro",
        eyebrow: "Why us",
        headline: "We know your business because it's our business",
        body: "Hiring recruiters is hard precisely because the best ones are the hardest to reach. We speak the language of billings, desks, splits, and ramp time — and our agents map the staffing talent market continuously, so we know who's performing, who's moving, and who's ready before your competitors do.",
      },
      {
        type: "list",
        id: "recruiting",
        eyebrow: "Recruiting Roles",
        headline: "Recruiting talent we place",
        items: ["Executive Recruiters", "Senior Recruiters", "Technical Recruiters", "Healthcare Recruiters", "Engineering Recruiters", "Locums Recruiters", "Government Recruiters", "Recruiting Managers", "Directors of Recruiting", "Vice Presidents of Recruiting"],
      },
      {
        type: "list",
        id: "sales",
        eyebrow: "Sales Roles",
        headline: "Sales talent we place",
        items: ["Business Development Executives", "Account Executives", "National Account Managers", "Regional Sales Directors", "Vice Presidents of Sales", "Chief Revenue Officers"],
      },
      {
        type: "list",
        id: "leadership",
        eyebrow: "Leadership Roles",
        headline: "Leadership talent we place",
        items: ["Branch Managers", "Regional Directors", "Managing Directors", "Operations Leaders", "Presidents", "CEOs", "Private Equity Operating Leaders"],
      },
      {
        type: "split",
        id: "offshore",
        eyebrow: "Offshore Recruiting Teams",
        headline: "Stand up offshore recruiting capacity, fast",
        body: "Expand your sourcing and delivery capacity with offshore recruiting teams built and managed to your standards. We recruit, structure, and ramp the team; our AI-native platform makes them productive faster.",
        bullets: ["Sourcer and recruiter pods", "Trained on your process and tech stack", "Agent-augmented for higher output", "Managed quality and reporting"],
      },
      {
        type: "split",
        eyebrow: "Agentic Recruiting Transformation",
        headline: "Modernize your firm with an AI-native platform",
        body: "Already have a team? We help staffing and search firms adopt agentic workflows — discovery, mapping, engagement, and intelligence — so your recruiters do more of what only humans can, and your firm competes on speed and coverage.",
        bullets: ["Agentic workflow design", "Tooling and integration guidance", "Recruiter enablement & training", "Productivity benchmarking"],
      },
      {
        type: "split",
        id: "ma",
        eyebrow: "Corporate Development & M&A",
        headline: "Growth, transactions, and operating support",
        body: "From recruiting team buildouts to executive search, staffing M&A support, and corporate development, Newport partners with owners, operators, and private equity to grow and transact with confidence.",
        bullets: ["Recruiting team buildouts", "Offshore recruiting programs", "Agentic recruiting transformation", "Executive search", "Staffing M&A support", "Corporate development support"],
        cta: { label: "Download our buyer NDA", route: "/nda" },
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== INDUSTRIES OVERVIEW =====================
  {
    route: "/industries",
    title: "Industries | Newport Search Group",
    description:
      "Specialized AI-native recruiting for cybersecurity, advanced energy, aerospace & defense, manufacturing, technology, and the staffing industry.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Industries",
        headline: "Specialization where talent is scarce",
        sub: "We focus where the talent market is tightest — and where deep domain knowledge and continuous market mapping make the difference between a search that stalls and one that closes.",
      },
      {
        type: "cards",
        eyebrow: "Industries Served",
        headline: "Sectors we know cold",
        cards: [
          { title: "Cybersecurity & Identity", body: "IAM, PAM, CIAM, cloud security, application security, GRC, risk management.", route: "/industries/cybersecurity" },
          { title: "Advanced Energy", body: "Power generation, infrastructure, and energy innovation.", route: "/industries/energy" },
          { title: "Aerospace & Defense", body: "Mission-driven technical, operational, and leadership talent.", route: "/industries/aerospace-defense" },
          { title: "Manufacturing", body: "Production, operations, quality, engineering, supply chain, plant leadership.", route: "/industries/manufacturing" },
          { title: "Technology", body: "Engineering, product, sales, and leadership for growth-stage and enterprise.", route: "/industries/technology" },
          { title: "Staffing & Recruiting", body: "Talent for staffing firms, search firms, and workforce solutions providers.", route: "/industries/staffing" },
        ],
      },
      {
        // BeaconContextPanel — contextual intelligence for the industry pages.
        type: "agentCta",
        agent: "beacon",
        tint: true,
        title: "What does this talent market look like?",
        body: "Beacon can explain how Newport's agents map a specialized market — who employs the skill, where the people sit, and what it takes to move them.",
        cta: "Ask Beacon",
        seed: "Talent market insights",
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== INDUSTRY: CYBERSECURITY =====================
  {
    route: "/industries/cybersecurity",
    title: "Cybersecurity & Identity Recruiting | Newport Search Group",
    description:
      "Specialized recruiting across IAM, PAM, CIAM, cloud security, application security, GRC, and risk management.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Industries / Cybersecurity & Identity",
        headline: "Cybersecurity & Identity recruiting",
        sub: "The security talent market is the tightest there is. Our agents map it continuously so your search starts ahead — and our recruiters know the difference between a résumé and real depth.",
        primary: { label: "Request Talent", route: "/contact?intent=talent" },
      },
      {
        type: "list",
        eyebrow: "Focus Areas",
        headline: "Where we specialize",
        items: ["Identity & Access Management (IAM)", "Privileged Access Management (PAM)", "Customer Identity (CIAM)", "Cloud Security", "Application Security", "Governance, Risk & Compliance (GRC)", "Risk Management"],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== INDUSTRY: ENERGY =====================
  {
    route: "/industries/energy",
    title: "Advanced Energy Recruiting | Newport Search Group",
    description:
      "Recruiting for organizations building the future of power generation, infrastructure, and energy innovation.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Industries / Advanced Energy",
        headline: "Advanced Energy recruiting",
        sub: "Supporting organizations building the future of power generation, infrastructure, and energy innovation.",
        primary: { label: "Request Talent", route: "/contact?intent=talent" },
      },
      {
        type: "list",
        eyebrow: "Focus Areas",
        headline: "Where we specialize",
        items: ["Power Generation", "Grid & Infrastructure", "Renewables & Storage", "Engineering & EPC", "Project Development", "Operations & Plant Leadership"],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== INDUSTRY: AEROSPACE & DEFENSE =====================
  {
    route: "/industries/aerospace-defense",
    title: "Aerospace & Defense Recruiting | Newport Search Group",
    description:
      "Helping mission-driven aerospace and defense organizations secure technical, operational, and leadership talent.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Industries / Aerospace & Defense",
        headline: "Aerospace & Defense recruiting",
        sub: "Helping mission-driven aerospace and defense organizations secure technical, operational, and leadership talent.",
        primary: { label: "Request Talent", route: "/contact?intent=talent" },
      },
      {
        type: "list",
        eyebrow: "Focus Areas",
        headline: "Where we specialize",
        items: ["Systems & Hardware Engineering", "Avionics & Software", "Manufacturing & Production", "Quality & Compliance", "Program Management", "Operational & Executive Leadership"],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== INDUSTRY: MANUFACTURING =====================
  {
    route: "/industries/manufacturing",
    title: "Manufacturing Recruiting | Newport Search Group",
    description:
      "Recruiting for production, operations, quality, engineering, supply chain, and plant leadership.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Industries / Manufacturing",
        headline: "Manufacturing recruiting",
        sub: "Recruiting for production, operations, quality, engineering, supply chain, and plant leadership.",
        primary: { label: "Request Talent", route: "/contact?intent=talent" },
      },
      {
        type: "list",
        eyebrow: "Focus Areas",
        headline: "Where we specialize",
        items: ["Production & Operations", "Quality & Continuous Improvement", "Manufacturing & Process Engineering", "Supply Chain & Procurement", "Maintenance & Reliability", "Plant & Site Leadership"],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== INDUSTRY: TECHNOLOGY =====================
  {
    route: "/industries/technology",
    title: "Technology Recruiting | Newport Search Group",
    description:
      "Building engineering, product, sales, and leadership teams for growth-stage and enterprise technology companies.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Industries / Technology",
        headline: "Technology recruiting",
        sub: "Building engineering, product, sales, and leadership teams for growth-stage and enterprise technology companies.",
        primary: { label: "Request Talent", route: "/contact?intent=talent" },
      },
      {
        type: "list",
        eyebrow: "Focus Areas",
        headline: "Where we specialize",
        items: ["Software & Platform Engineering", "Data & AI/ML", "Product & Design", "Go-to-Market & Sales", "Customer Success", "Technology Leadership"],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== INDUSTRY: STAFFING =====================
  {
    route: "/industries/staffing",
    title: "Staffing & Recruiting Industry Talent | Newport Search Group",
    description:
      "Specialized recruiting for staffing firms, search firms, workforce solutions providers, and recruiting organizations.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Industries / Staffing & Recruiting",
        headline: "Staffing & Recruiting industry talent",
        sub: "Specialized recruiting for staffing firms, search firms, workforce solutions providers, and recruiting organizations.",
        primary: { label: "Build Your Team", route: "/contact?intent=talent" },
      },
      {
        type: "split",
        eyebrow: "Deep dive",
        headline: "The full picture: We Recruit Recruiters",
        body: "This is more than an industry for us — it's a dedicated practice. See the recruiting, sales, and leadership roles we place, plus offshore buildouts, agentic transformation, and M&A support.",
        cta: { label: "Explore Staffing Industry Solutions", route: "/staffing-industry" },
        bullets: ["Recruiting, sales & leadership roles", "Offshore recruiting teams", "Agentic recruiting transformation", "Staffing M&A support"],
      },
      { type: "ctaRef", ref: "buildYourTeam" },
    ],
  },

  // ===================== JOBS =====================
  {
    route: "/jobs",
    title: "Jobs | Newport Search Group",
    description:
      "Search open roles and apply online across engineering, manufacturing, cybersecurity, executive, sales, and operations.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Jobs",
        headline: "Find your next role",
        sub: "Search open roles and apply online in a few minutes. Don't see the right fit? Tell us what you're looking for and we'll reach out when one opens.",
        primary: { label: "Tell us what you're looking for", route: "/contact?intent=candidate" },
      },
      {
        type: "jobsearch",
        eyebrow: "Search",
        headline: "Browse open roles",
      },
      {
        // Contextual entry point to Finn. `seed` sends his first question for
        // the candidate so the panel opens already on-topic.
        type: "agentCta",
        agent: "finn",
        tint: true,
        title: "Not sure where to start?",
        body: "Finn, Newport's candidate experience agent, can help you narrow down roles, explain how applying works, and put you in front of a recruiter.",
        cta: "Ask Finn",
        seed: "Find jobs for me",
      },
      {
        type: "cards",
        eyebrow: "Categories",
        headline: "Explore by category",
        cards: [
          { title: "Engineering", body: "Software, hardware, systems, and platform roles." },
          { title: "Manufacturing", body: "Production, quality, supply chain, and plant leadership." },
          { title: "Cybersecurity", body: "IAM, cloud security, AppSec, GRC, and risk." },
          { title: "Executive", body: "C-suite, VP, and functional leadership mandates." },
          { title: "Staffing Industry", body: "Recruiters, sales, and leadership for staffing firms." },
          { title: "Sales", body: "Business development, account management, and revenue leadership." },
          { title: "Operations", body: "Ops leadership, program management, and continuous improvement." },
        ],
      },
      {
        type: "split",
        eyebrow: "Stay in the loop",
        headline: "Get matched to new roles",
        body: "Tell us once what you're looking for. Our recruiters, backed by agentic talent intelligence, reach out when there's a genuine fit. To send a resume for a role that is open now, apply on that role's page.",
        cta: { label: "Tell us what you're looking for", route: "/contact?intent=candidate" },
      },
    ],
  },

  // ===================== RESOURCES =====================
  {
    route: "/resources",
    title: "Resources | Newport Search Group",
    description:
      "Insights on AI-native recruiting, hiring trends, the staffing industry, talent intelligence, executive hiring, and AI in recruiting.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Resources",
        headline: "Insights from the front lines of AI-native recruiting",
        sub: "Perspectives on where hiring is going — and how to win talent in the markets that matter most.",
      },
      {
        // Articles live in src/articles.js — add one there and rebuild.
        type: "articleList",
        eyebrow: "Latest Articles",
        headline: "Browse the latest",
      },
      {
        type: "split",
        eyebrow: "Newsletter",
        headline: "Get our talent intelligence briefing",
        body: "A periodic, no-fluff briefing on hiring trends and the AI-native recruiting shift. Subscribe and stay ahead of the market.",
        cta: { label: "Subscribe", route: "/contact?intent=subscribe" },
      },
    ],
  },

  // ===================== CONTACT =====================
  {
    route: "/contact",
    title: "Contact | Newport Search Group",
    description:
      "Let's build your team. Whether you need one critical hire, a project team, or recruiters for your staffing firm, Newport delivers.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Contact",
        headline: "Let's build your team.",
        sub: "Whether you need one critical hire, an entire project team, or recruiters for your staffing firm, Newport Search Group delivers talent solutions built for the future.",
        secondary: { label: "Download our buyer NDA", route: "/nda" },
      },
      { type: "form" },
    ],
  },

  // ===================== NDA =====================
  // The PDF is site.ndaFile in src/assets/. Its address never changes: to revise the NDA, replace the file and
  // update `updated` below. Only the blank template belongs here; this site is public, so a signed or
  // deal-specific agreement must never be added.
  {
    route: "/nda",
    title: "Buyer Non-Disclosure Agreement | Newport Search Group LLC",
    description:
      "Download Newport Search Group's buyer non-disclosure agreement as a PDF, and see how to return a signed copy.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Newport Search Group LLC",
        headline: "Buyer Non-Disclosure Agreement",
        sub: "For buyers and investors looking at a business Newport is introducing. Sign it before we share confidential information.",
        primary: { label: "Download the NDA (PDF)", route: "/assets/" + site.ndaFile },
      },
      {
        type: "legal",
        updated: site.ndaUpdated,
        body: [
          { h2: "How to use it" },
          { ul: [
            "Download the PDF and review it.",
            "Fill in the date, your company name and address, then sign.",
            "Email the signed copy to " + site.email + ". We will countersign and send it back.",
          ] },
          { h2: "Not a buyer, or need a change?" },
          { p: "This agreement is for buyers. If you are an owner thinking about a sale, a client or a candidate, or you would like to propose a change or use your company's agreement, email us and a person will handle it." },
          { contact: { name: site.legalName, email: site.email } },
        ],
      },
    ],
  },

  // ===================== PRIVACY POLICY =====================
  {
    route: "/privacy-policy",
    title: "Privacy Policy | Newport Search Group LLC",
    description:
      "How Newport Search Group LLC collects, uses, discloses, and safeguards personal information, including SMS/MMS messaging and consent data.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Newport Search Group LLC",
        headline: "Privacy Policy",
        sub: "How Newport Search Group LLC collects, uses, discloses, and safeguards the information you share with us.",
      },
      {
        type: "legal",
        updated: "Effective Date: September 15, 2026",
        body: [
          { h2: "Introduction" },
          { p: "Newport Search Group LLC (“Newport Search Group,” “Newport,” “we,” “us,” or “our”) respects your privacy and is committed to protecting the personal information you provide to us. This Privacy Policy explains how we collect, use, disclose, and safeguard information when you interact with Newport Search Group, including through our website, recruiting and staffing services, telephone communications, email, and SMS/MMS messaging." },

          { h2: "Information We Collect" },
          { p: "We may collect personal information that you voluntarily provide to us, including your name, email address, telephone number, mailing address, employment history, résumé, professional qualifications, certifications, skills, job preferences, availability, compensation expectations, and other information relevant to recruiting, staffing, employment, or business services." },
          { p: "We may also collect information from communications with you, including email correspondence, telephone communications, SMS/MMS messages, job applications, interviews, and other interactions with Newport Search Group." },
          { p: "When you consent to SMS/MMS communications, we may maintain records relating to your mobile telephone number, consent status, date or method of consent, messaging preferences, and opt-out requests." },

          { h2: "How We Use Your Information" },
          { p: "Newport Search Group may use personal information to provide recruiting and staffing services; identify and communicate relevant employment opportunities; evaluate candidate qualifications; coordinate applications and interviews; communicate regarding availability, assignments, placements, onboarding, and employment-related matters; communicate with clients regarding staffing requirements and candidates; respond to inquiries; maintain business and compliance records; improve our services; and comply with applicable legal and regulatory requirements." },
          { p: "Providing a mobile telephone number does not automatically authorize Newport Search Group to send SMS/MMS messages where consent is required. We obtain appropriate consent before sending such communications." },

          { h2: "SMS/MMS Communications" },
          { p: "If you consent to receive SMS/MMS messages from Newport Search Group, messages may relate to recruiting and staffing activities, including job opportunities, candidate inquiries, application status, interview scheduling and reminders, availability, onboarding, assignments, placements, and related staffing communications." },
          { p: "Message frequency varies. Message and data rates may apply." },
          { p: "You may opt out of SMS/MMS communications at any time by replying STOP to a message from Newport Search Group. You may reply HELP for assistance." },
          { p: "Consent to receive SMS/MMS communications is not a condition of purchasing goods or services from Newport Search Group." },

          { h2: "Mobile Information and SMS Consent" },
          { p: "No mobile information will be shared with third parties or affiliates for marketing or promotional purposes." },
          { p: "Text messaging originator opt-in data and consent information will not be shared with any third parties, except as necessary to provide the messaging service or as required by law." },
          { p: "Newport Search Group does not sell SMS/MMS opt-in information or consent records." },
          { p: "This SMS-specific restriction applies notwithstanding any other provision of this Privacy Policy concerning the disclosure or sharing of information." },

          { h2: "How We May Share Other Information" },
          { p: "Newport Search Group does not sell your personal information, and does not share personal information with third parties or affiliates for their own marketing or promotional purposes." },
          { p: "Outside of mobile information and SMS consent data addressed above, Newport Search Group may disclose personal information only as described in this Privacy Policy and when reasonably necessary to provide recruiting and staffing services." },
          { p: "For example, with appropriate authorization or where otherwise permitted, candidate information may be provided to prospective or current clients in connection with employment opportunities, assignments, placements, or staffing services." },
          { p: "We may also use service providers that perform services on our behalf, such as technology, communications, data hosting, recruiting, administrative, or professional services. Such providers may receive information only as reasonably necessary to perform services on our behalf and are expected to protect the information appropriately." },
          { p: "We may also disclose information when required by law, legal process, governmental request, or when reasonably necessary to protect the rights, property, security, or safety of Newport Search Group, our clients, candidates, employees, or others." },

          { h2: "Data Security" },
          { p: "Newport Search Group uses reasonable administrative, technical, and organizational safeguards designed to protect personal information from unauthorized access, disclosure, alteration, misuse, or destruction. However, no electronic transmission or storage system can be guaranteed to be completely secure." },

          { h2: "Data Retention" },
          { p: "We retain personal information for as long as reasonably necessary to provide our recruiting and staffing services, maintain appropriate business records, fulfill the purposes described in this Privacy Policy, and comply with applicable legal, contractual, and regulatory obligations." },

          { h2: "Your Choices" },
          { p: "You may contact Newport Search Group to request that we update or correct certain personal information. You may opt out of marketing email communications by following the unsubscribe instructions provided in those communications, where applicable. For SMS/MMS communications, reply STOP to opt out or HELP for assistance." },

          { h2: "Third-Party Websites" },
          { p: "Our website or communications may contain links to websites or services operated by third parties. Newport Search Group is not responsible for the privacy practices of third-party websites, and their handling of information is governed by their respective privacy policies." },

          { h2: "Changes to This Privacy Policy" },
          { p: "Newport Search Group may update this Privacy Policy periodically to reflect changes in our business practices, services, technology, or applicable requirements. The effective date displayed at the top of this policy indicates when it was most recently updated." },

          { h2: "Contact Newport Search Group" },
          { contact: { name: "Newport Search Group", email: "Derrek@newportsg.com", website: "newportsg.com" } },
        ],
      },
    ],
  },

  // ===================== SMS TERMS =====================
  {
    route: "/sms-terms",
    title: "SMS/MMS Terms & Conditions | Newport Search Group LLC",
    description:
      "Terms governing Newport Search Group SMS/MMS text messaging: program description, consent, message frequency, rates, STOP/HELP, and privacy.",
    sections: [
      {
        type: "breadcrumbHero",
        eyebrow: "Newport Search Group LLC",
        headline: "SMS/MMS Terms & Conditions",
        sub: "The terms that govern text messaging communications from Newport Search Group LLC.",
      },
      {
        type: "legal",
        updated: "Effective Date: September 15, 2026",
        body: [
          { p: "These SMS/MMS Terms & Conditions govern text messaging communications provided by Newport Search Group LLC (“Newport Search Group,” “Newport,” “we,” “us,” or “our”)." },

          { h2: "Program Description" },
          { p: "By providing your mobile telephone number and consenting to receive SMS/MMS communications from Newport Search Group, you agree that Newport Search Group may send you text messages relating to our recruiting and staffing services." },
          { p: "Messages may include communications regarding:" },
          { ul: [
            "Job opportunities and recruiting communications",
            "Candidate inquiries and application status",
            "Interview scheduling and interview reminders",
            "Candidate availability",
            "Onboarding and placement information",
            "Work assignments and assignment updates",
            "Staffing-related communications",
            "Responses to questions or requests you send to Newport Search Group",
          ] },

          { h2: "Consent" },
          { p: "Newport Search Group obtains consent before sending SMS/MMS messages when consent is required. Consent may be provided verbally, electronically, through an eligible website form, or through another compliant opt-in method." },
          { p: "Your consent to receive SMS/MMS communications is voluntary and is not a condition of purchasing any goods or services from Newport Search Group." },

          { h2: "Message Frequency" },
          { p: "Message frequency varies depending upon your interactions with Newport Search Group, available employment opportunities, applications, interviews, assignments, and other recruiting or staffing activities." },

          { h2: "Message and Data Rates" },
          { p: "Message and data rates may apply according to the terms of your mobile telephone service plan. Newport Search Group does not charge a separate fee for receiving SMS/MMS messages, although your wireless carrier may impose charges." },

          { h2: "Opting Out — STOP" },
          { p: "You may opt out of Newport Search Group SMS/MMS communications at any time by replying STOP to any SMS message you receive from us. After opting out, you may receive a confirmation message, and Newport Search Group will cease sending SMS/MMS messages covered by your opt-out unless you subsequently provide consent to receive them again." },

          { h2: "Help and Support — HELP" },
          { p: "If you need assistance or have questions about Newport Search Group SMS/MMS communications, reply HELP to any SMS message you receive from us, or contact Newport Search Group at Derrek@newportsg.com." },

          { h2: "Privacy" },
          { p: "Your personal information and mobile telephone number are handled in accordance with the Newport Search Group Privacy Policy." },
          { p: "No mobile information will be shared with third parties or affiliates for marketing or promotional purposes." },
          { p: "Text messaging originator opt-in data and consent information will not be shared with any third parties, except as necessary to provide the messaging service or as required by law." },

          { h2: "Supported Carriers and Delivery" },
          { p: "SMS/MMS delivery is subject to your wireless carrier's network availability and other technical factors outside Newport Search Group's control. Newport Search Group and wireless carriers cannot guarantee that every message will be delivered." },

          { h2: "Changes to These Terms" },
          { p: "Newport Search Group may update these SMS/MMS Terms & Conditions periodically. Changes will become effective when the revised terms are posted, subject to applicable law." },

          { h2: "Contact Information" },
          { contact: { name: "Newport Search Group", email: "Derrek@newportsg.com", website: "newportsg.com" } },
        ],
      },
    ],
  },
];

// Reusable CTA blocks referenced by `ctaRef`
// ---------------------------------------------------------------------------
// Contact intents
// ---------------------------------------------------------------------------
// /contact?intent=<key> opens the form already fitted to why the visitor came:
// the page headline, the preselected need, the labels and the button. `need`
// must match an <option> in the form (build.js form()). Without an intent, or
// without JavaScript, the page shows the general form. Keep promises out of the
// copy that the form cannot keep: it sends a message, it does not book a time
// or take a file.
const contactIntents = {
  consultation: {
    need: "Schedule a Consultation",
    headline: "Book a consultation.",
    sub: "Tell us what you are hiring for and when you are free. A recruiter replies by email to set a time.",
    messageLabel: "What you are hiring for, and when you are free",
    button: "Request a consultation",
  },
  talent: {
    need: "Request Talent",
    headline: "Request talent.",
    sub: "Tell us the role, the location and when you need someone. A recruiter replies by email.",
    messageLabel: "The role, the location and the timing",
    button: "Request talent",
  },
  recruiter: {
    need: "Staffing Firm — Hire Recruiters",
    headline: "Build your firm's team.",
    sub: "Tell us which seats you need to fill: recruiting, sales or leadership. A recruiter who knows the staffing industry replies by email.",
    messageLabel: "The seats you need to fill",
    button: "Request recruiters",
  },
  // The form sends a message; it cannot take a file. A resume travels with an
  // application on a role's own page (the Spott board), or by email afterwards.
  candidate: {
    need: "Candidate: looking for a role",
    headline: "Tell us what you're looking for.",
    sub: "Send your details once. A recruiter reviews them against our open searches and writes back when there is a genuine fit.",
    companyLabel: "Current employer (optional)",
    messageLabel: "The role you want, and where",
    messagePlaceholder: "Role, location, and a link to your LinkedIn profile if you have one",
    note: "This form cannot take attachments. To send a resume for a role that is open now, use Apply now on that role's page. Otherwise a recruiter will ask for it by email.",
    hide: ["hiringNeed"],
    button: "Send my details",
  },
  subscribe: {
    need: "Newsletter Subscription",
    headline: "Get the briefing.",
    sub: "A periodic, no-fluff briefing on hiring trends and the AI-native recruiting shift.",
    hide: ["phone", "message"],
    button: "Subscribe",
  },
};

const ctaBlocks = {
  buildYourTeam: {
    type: "cta",
    headline: "Let's build your team.",
    body: "Whether you need one critical hire, an entire project team, or recruiters for your staffing firm, Newport delivers talent solutions built for the future.",
    primary: { label: "Schedule a Consultation", route: site.schedulingUrl },
    secondary: { label: "Request Talent", route: "/contact?intent=talent" },
  },
};

const seoKeywords = [
  "AI-native recruiting platform", "AI-native staffing", "agentic staffing company", "AI recruiting firm", "executive search firm",
  "contract staffing agency", "staffing industry recruiting", "recruit recruiters",
  "cybersecurity recruiting", "manufacturing staffing", "aerospace recruiting", "energy recruiting",
];

module.exports = { site, nav, footer, pages, ctaBlocks, seoKeywords, contactIntents };
