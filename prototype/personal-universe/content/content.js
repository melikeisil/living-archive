/* =====================================================================
   MELIKE IŞIL UTAL — THE PERSONAL UNIVERSE
   All editable content lives here. Add a project by adding one object
   to `projects`; the home page, Work list, chapters and case-study routes
   pick it up automatically.
   Text in [brackets] is a placeholder waiting for a real detail.
   ===================================================================== */
window.CONTENT = {
  person: {
    name: 'Melike Işıl Utal',
    first: 'Melike',
    role: 'Computer engineer',
    city: 'Istanbul',
    intro: "I design digital products and build them to work.",
    positioning: "Computer engineer focused on product design, UX/UI and mobile development \u2014 taking ideas from the first sketch to a working app.",
    aboutLead: "I'm Melike — a computer engineer who designs mobile products and builds them.",
    line: 'An evolving collection of things I build, things I love, and everything in between.',
    email: 'melikeisilutal@gmail.com',
    links: [
      { label: 'GitHub', url: 'https://github.com/melikeisil' },
      { label: 'LinkedIn', url: 'https://linkedin.com/in/melike-isil-utal' },
      { label: 'Pinterest', url: 'https://tr.pinterest.com/melikeisilutal/' }
    ],
    portrait: 'assets/img/portrait.jpg',
    about: [
      "I graduated in Computer Engineering from İstanbul Aydın University in June 2026, after studying in English. My work sits where product design meets engineering: I like to decide how a product should look and feel, and then build it myself — from the first sketch in Figma to a working mobile app and the API behind it.",
      "Most of my hands-on experience is in mobile and backend development. I build cross-platform apps with Flutter and React Native, and services with Java and Spring Boot. In HydroGuard, a TÜBİTAK 2209-A funded project, I worked in a three-person team on an IoT system: I programmed the ESP32 and connected live sensor data to the Flutter app over MQTT. In Iris, I built an AI layer on Jira that suggests how work should be split and assigned, while risky decisions always go to a person.",
      "Two internships grounded this in real teams. At Veribel Yazılım I worked on frontend development and UI implementation for web applications. At IC İbrahim Çeçen Yatırım Holding I joined the SAP ABAP team, working on enterprise systems, debugging and database tasks.",
      "Stil & Müzik is where both sides meet: my own idea, designed and developed by me — a mobile app that brings a wardrobe and music into one personal space. Music, fashion and photography are a big part of my life, and I keep moodboards for almost everything; that habit of noticing details is what I bring to the interfaces I design.",
      "I'm looking for roles in product design, UX/UI design and mobile development, where I can shape a product and help build it."
    ]
  },

  /* status: 'Completed' | 'In progress' | 'Concept' — only what the evidence supports */
  projects: [
    {
      slug: 'hydroguard', featured: true, no: '01', name: 'HydroGuard', alias: 'Soilless farming automation',
      category: 'IoT', tags: ['IoT', 'Mobile', 'Backend'], status: 'Completed', year: '',
      room: 'studio',
      kicker: 'Sensors, water and a calmer greenhouse',
      intro: 'An IoT system for NFT hydroponic farming that monitors pH, EC, water temperature and water level, and streams the readings in real time to a Flutter app. Supported by TÜBİTAK 2209-A.',
      role: 'ESP32 sensor programming and testing, Flutter–MQTT communication, Spring Boot REST APIs, Docker setup, Grafana dashboards',
      stack: ['ESP32', 'Arduino IDE', 'MQTT', 'Spring Boot', 'PostgreSQL', 'InfluxDB', 'Grafana', 'Flutter', 'Docker'],
      repo: null, repoNote: 'Repository not public',
      hero: { type: 'phones', ar: '702/1374', items: [{ img: 'assets/img/hg-devices.jpg', bg: '#ffffff' }, { img: 'assets/img/hg-dash.jpg', bg: '#ffffff' }, { img: 'assets/img/hg-telemetry.jpg', bg: '#ffffff' }] },
      cover: { img: 'assets/img/hydroguard-setup.jpg' },
      palette: { bg: '#18201b', ink: '#E8DFD0', accent: '#9fb38a' },
      overview: 'A TÜBİTAK 2209-A supported undergraduate research project. Sensors in an NFT hydroponic setup report water quality; the data moves over MQTT to a backend, a time-series store and a mobile app.',
      problem: 'In soilless farming the nutrient solution has to stay within narrow limits. pH, EC, temperature and water level need to be watched continuously, not checked by hand now and then.',
      approach: 'ESP32 boards programmed in Arduino IDE read the sensors and publish over MQTT. A Spring Boot REST backend stores readings in PostgreSQL and InfluxDB, Grafana visualises them, and a Flutter app follows the values in real time. Services run in Docker.',
      features: ['pH, EC, water temperature and water level monitoring', 'Real-time readings over MQTT', 'Flutter mobile app', 'Spring Boot REST APIs', 'Time-series storage with InfluxDB', 'Grafana dashboards'],
      arch: { chain: ['ESP32 sensors', 'MQTT', 'Spring Boot backend'], hub: 2, branches: ['PostgreSQL + InfluxDB', 'Grafana dashboards', 'Flutter app'] },
      archNote: 'From the project description in my CV.',
      galleryNote: 'Figures from the project report (Chapter 5).',
      gallery: [
        { frame: 'showcase', img: 'assets/img/hg-store.jpg', cap: 'Dashboard, devices, telemetry, alerts and automation — the Flutter app screens from the project report.' },
        { frame: 'chart', img: 'assets/img/hydroguard-architecture.jpg', cap: 'System architecture: sensors and pumps, ESP32, MQTT, Spring Boot, storage and AI services, Flutter app.' },
        { frame: 'chart', img: 'assets/img/hydroguard-setup.jpg', cap: 'Prototype setup: tanks, sensors, dosing pumps and the grow bed.' },
        { frame: 'chart', img: 'assets/img/hydroguard-hardware.jpg', cap: 'Hardware block diagram: three pumps driven through MOSFETs from the ESP32.' },
        { frame: 'chart', img: 'assets/img/hydroguard-control.jpg', cap: 'Closed-loop control: safety guards before any dosing command.' },
        { frame: 'chart', img: 'assets/img/hydroguard-ai.jpg', cap: 'Analytics and AI: anomaly detection, trends, health score and recommendations.' }
      ]
    },
    {
      slug: 'iris', featured: true, no: '02', name: 'Iris', alias: 'SmartWork AI Platform',
      category: 'AI · Backend', tags: ['AI', 'Backend', 'Web'], status: 'In progress', year: '',
      room: 'studio',
      kicker: 'Work orchestration that knows when to ask a human',
      intro: 'An AI-assisted work orchestration layer for Jira: it analyses requests with a language model, breaks them into tasks, ranks who should take them and routes every decision through a policy engine.',
      role: 'Spring Boot backend (JWT, multi-tenancy), FastAPI LLM service, Jira OAuth, MCP server, policy engine and the three-panel AI review screen',
      stack: ['Java 21', 'Spring Boot 3', 'PostgreSQL 16', 'Python', 'FastAPI', 'React', 'TypeScript', 'MCP', 'Docker Compose'],
      repo: 'https://github.com/melikeisil/Iris',
      hero: { type: 'poster', img: 'assets/img/iris-poster.jpg' },
      cover: { img: 'assets/img/iris-review.jpg' },
      palette: { bg: '#15151a', ink: '#E8DFD0', accent: '#A9A9A3' },
      overview: 'Iris takes work from two directions — tickets and planned project work — and turns a request into actionable items with suggested assignees.',
      problem: 'Incoming requests often need to be split up, assigned and approved by hand. Automating that is useful only if the system stays predictable and stops for people when a decision matters.',
      approach: 'Four processes and one database. Spring Boot owns all state, policy and authorisation; the FastAPI service is a stateless analysis function with a deterministic mock provider so demos never depend on a live model; the MCP adapter only translates protocol.',
      features: ['LLM analysis of tickets and requests', 'Decomposition into work items with typed links', 'Deterministic assignee ranking', 'Policy engine with approval queues and escalation', 'Role-aware React interface', 'Optional MCP adapter'],
      arch: { chain: ['React + TypeScript frontend', 'Spring Boot core — state, workflow, policy', 'PostgreSQL'], hub: 1, branches: ['FastAPI AI service — stateless analysis', 'MCP adapter — protocol translator', 'Jira Cloud — approved outcomes synced'] },
      archNote: 'From the repository README.',
      gallery: [
        { frame: 'browser', img: 'assets/img/iris-review.jpg', cap: 'Team lead review — the AI analysis, the backend policy decision and the final decision side by side.' },
        { frame: 'browser', img: 'assets/img/iris-detail.jpg', cap: 'An onboarding request the AI could not size: it stops and asks for the role and the start date.' },
        { frame: 'browser', img: 'assets/img/iris-manager.jpg', cap: 'A production payments incident routed to manager approval because it affects production.' },
        { frame: 'browser', img: 'assets/img/iris-dashboard.jpg', cap: 'Employee dashboard with the requests waiting for information.' }
      ],
      galleryNote: 'Screens from the app running locally with Docker Compose: the seeded demo organisation, the deterministic mock AI provider and no Jira connection. The candidate list on the review screens is the frontend\'s labelled demo data.',
    },
    {
      slug: 'stil-muzik', featured: true, no: '03', name: 'Stil & Müzik', alias: 'Still Music',
      category: 'Mobile', tags: ['Mobile', 'Product'], status: 'In progress', year: '2026',
      room: 'listening-room',
      kicker: 'Your wardrobe, with a soundtrack',
      intro: 'A hand-drawn living space for fashion and music. You walk into a lit-up building where every window is a room — your wardrobe, a photobooth, a mailbox, a studio. Outfits get a soundtrack, and the small, real problems of getting dressed get answers.',
      role: 'Idea, product design and development',
      stack: ['React Native', 'Expo', 'NativeWind', 'Supabase', 'OpenRouter (via Edge Functions)'],
      repo: null, repoNote: 'Private repository',
      hero: { type: 'image', img: 'assets/img/sm-hero.webp' },
      cover: { img: 'assets/img/sm-cover.jpg' },
      palette: { bg: '#3a1420', ink: '#F1E7D6', accent: '#D9A441' },
      overview: 'Stil & Müzik treats your style as a place you live in, not a list you scroll. Each room has one job: build an outfit in your own room, keep everything you own in the wardrobe, shoot a strip in the photobooth, send a letter with a song. It is in active development; the current build covers the building, your room, the wardrobe and outfits, the wishlist and shopping bag, the photobooth, the board, the studio and the mailbox.',
      problem: 'Most wardrobe apps are spreadsheets with photos, and music lives somewhere else entirely — yet the way we dress is tied to moods, places and songs. The goal is one personal space that answers everyday questions: what do I own, what goes together, should I really buy this, what is my size at this brand — and that makes the answers feel like yours.',
      approach: 'Navigation is a building you explore like a game rather than a menu, and nothing appears in two places. Instead of a long sign-up survey, style questions are asked a little at a time, in the room where they matter. A day, night or automatic theme, editorial serif type with handwritten notes and hand-drawn objects give it its own signature. API keys stay in Supabase Edge Functions, and every table is protected by row-level security with tests.',
      features: ['Know what you own: every piece photographed and sorted by category, colour, brand and folder', 'Build outfits in your room and save them into collections such as Concert, Office or Holiday', 'Give an outfit a soundtrack — pin a song to a look or a photo strip', 'Ask before you buy: things wait in the shopping bag, and move to the wardrobe once bought', 'Size passport: your size, brand by brand, so online orders fit', 'Colours that suit your skin undertone, and a monthly budget', 'Photobooth strips and boards, exported as 9:16 stories or 4:5 posts', 'Letters with a note and a song, opened by link even without the app', 'Day, night or automatic theme; English and Turkish'],
      arch: { chain: ['Expo / React Native app', 'Supabase (auth, database, storage)'], hub: 1, branches: ['Edge Functions — server-side AI calls', 'OpenRouter — language model provider'] },
      archNote: 'High-level shape only. The repository is private, so no code is shown.',
      galleryNote: 'Screens from the app on a phone.',
      gallery: [
        { frame: 'showcase', img: 'assets/img/sm-store.jpg', cap: 'Your room by day and night, the photobooth, frames, a strip with a song and the studio.' },
        { frame: 'showcase', img: 'assets/img/sm-store-2.jpg', cap: 'Wardrobe, outfits, a saved look, the wishlist and the shopping bag.' },
        { frame: 'showcase', img: 'assets/img/sm-store-3.jpg', cap: 'The board, the mailbox, a letter with a song, a shared letter link, size passport and favourite shops.' },
        { frame: 'showcase', img: 'assets/img/sm-store-4.jpg', cap: 'A blank board, colours, profile and a board exported as a story.' }
      ],
      board: 'assets/img/sm-moodboard.jpg'
    },
    {
      slug: 'canliraf', no: '04', name: 'CanlıRaf', alias: 'Live catalogue for jewellery wholesalers',
      category: 'Web · Mobile', tags: ['Web', 'Mobile', 'Product'], status: 'In progress', year: '', room: 'studio',
      kicker: "Shelf, catalogue and order, live in one place",
      intro: "A live catalogue and order-preparation assistant for costume-jewellery wholesalers. It connects the physical shop, the digital catalogue and the customer's order, so what a buyer sees is what is actually on the shelf. Built as a hackathon demo and now growing into a B2B marketplace for small businesses.",
      stack: ['Next.js 16', 'TypeScript', 'Tailwind CSS 4', 'shadcn/ui', 'Supabase', 'Postgres', 'Realtime', 'Zod', 'PWA', 'Vercel'],
      repo: 'https://github.com/melike1051/Canl-Raf',
      hero: { type: 'phones', ar: '390/844', items: [{ img: 'assets/img/cr-m-catalog.jpg', bg: '#faf7f2' }, { img: 'assets/img/cr-m-staff.jpg', bg: '#faf7f2' }, { img: 'assets/img/cr-m-market.jpg', bg: '#faf7f2' }] },
      cover: { img: 'assets/img/cr-store.jpg' },
      palette: { bg: '#2a0b16', ink: '#F3E7EA', accent: '#E8B84A' },
      overview: "CanlıRaf is not an ERP or a classic stock program. A buyer opens the wholesaler's catalogue from a link, builds an order list and sends it over WhatsApp; at the same moment it lands in the wholesaler's panel as a request. The system suggests a branch for each item, the wholesaler confirms, and the picking task drops onto a staff member's phone.",
      problem: "In jewellery wholesale, stock sits on shelves across several branches, while orders arrive as photos and WhatsApp messages. CanlıRaf keeps the catalogue tied to what is on the shelf, shows how recently each item was checked, and tells the wholesaler where to fulfil an item when a branch runs out.",
      approach: "Every write goes through the server; the browser only reads catalogue data. Business rules live in Postgres functions such as suggest_branch, confirm_order and pick_item that only the service role can run, and only the stock table streams over Supabase Realtime. Staff screens are built for one-handed use, with large buttons and little text. There is no payment in the app: the wholesaler confirms stock and sends the total and IBAN over WhatsApp, the way the trade already works.",
      features: ["A customer catalogue that opens from a link, with search, categories and a freshness label on every item", "An order list sent over WhatsApp and recorded as a request at the same time", "A suggested branch for each item; the wholesaler confirms before staff are notified", "A one-handed staff screen for picking: Picked, Not on the shelf, Sold out at this branch", "Live stock: a change on the shelf updates the panel and the catalogue within seconds", "Catalogue import from a Google Drive folder, or bulk photo upload", "An installable PWA with app badges and shortcuts", "A marketplace demo for small businesses: discover and follow wholesalers, one cart across wholesalers"],
      arch: { chain: ["Catalogue, staff and wholesaler screens — Next.js PWA", "Next.js server routes — sessions, validation, every write", "Supabase Postgres — business rules in SQL functions"], hub: 1, branches: ["Supabase Realtime — live stock", "Supabase Storage — product photos", "Google Drive API — catalogue import", "WhatsApp — order list and confirmation"] },
      archNote: 'From the repository README.',
      gallery: [
        { frame: 'showcase', img: 'assets/img/cr-store.jpg', cap: "Customer catalogue, order list, staff screen and the marketplace demo." },
        { frame: 'browser', img: 'assets/img/cr-stage.jpg', cap: "The stage screen: the wholesaler panel, the live customer catalogue and the latest stock movements along the bottom." },
        { frame: 'browser', img: 'assets/img/cr-panel.jpg', cap: "Stock by branch, with freshness and filters for low, sold-out, unchecked and stale items." },
        { frame: 'browser', img: 'assets/img/cr-catalog.jpg', cap: "The customer catalogue on a desktop screen." }
      ],
      galleryNote: "Screens from the app running locally with its built-in fake Supabase and demo data. Product pictures are the app's labelled sample images, and the marketplace screens use demo data."
    },
    {
      slug: 'ownify', no: '05', name: 'Ownify', alias: 'Classifieds marketplace',
      category: 'Backend · Web', tags: ['Backend', 'Web'], status: 'Completed', year: '',
      room: 'studio',
      note: 'Built during my studies to learn and strengthen my software foundations.',
      kicker: 'Everything you sell, one listing away',
      intro: 'A classifieds marketplace in the spirit of sahibinden.com — cars, homes, land and electronics — where people post listings with photos, filter and search, keep a wishlist and message the seller. Spring Boot on the server, plain HTML, CSS and JavaScript in the browser.',
      role: 'Frontend in HTML, CSS and JavaScript; backend structure and data model',
      stack: ['Java 17+', 'Spring Boot', 'Spring MVC', 'Spring Security', 'H2 (file-based)', 'WebSocket', 'HTML · CSS · JavaScript', 'Maven'],
      repo: 'https://github.com/melikeisil/Ownify',
      hero: { type: 'poster', img: 'assets/img/ownify-poster.jpg' },
      cover: { img: 'assets/img/ownify-shop.jpg' },
      palette: { bg: '#E8DFD0', ink: '#211B1B', accent: '#642F3C', light: true },
      overview: 'Ownify was a learning project, so it runs locally on a file-based H2 database rather than in production. Passwords are read from environment variables, never stored in configuration.',
      problem: 'A marketplace needs accounts, listings, saved items and a way for buyers and sellers to talk — with the data kept safe.',
      approach: 'A layered Spring Boot application: controllers, services, JPA repositories and entities, with Spring Security for authentication and a REST API for products, categories and users.',
      features: ['Registration and login', 'Listings with photo upload (at least one photo required)', 'Shop with category, brand, location, price filters and search', 'Wishlist', 'Buyer–seller messages stored on the server', 'Seller dashboard with own listings', 'REST API (products, categories, users, messages)'],
      arch: { chain: ['Static HTML / CSS / JS', 'Spring Boot (MVC + Security)', 'H2 database (file)'], hub: 1, branches: ['REST API — products, messages, wishlist', 'Image uploads — stored on disk'] },
      archNote: 'From the repository README.',
      gallery: [
        { frame: 'browser', img: 'assets/img/ownify-shop.jpg', cap: 'Shop — listings from the database, filterable by category, brand, location and price.' },
        { frame: 'browser', img: 'assets/img/ownify-product.jpg', cap: 'Listing detail with the seller, wishlist and "Message Seller".' },
        { frame: 'browser', img: 'assets/img/ownify-messages.jpg', cap: 'Buyer–seller messages, stored on the server.' },
        { frame: 'browser', img: 'assets/img/ownify-dashboard-c.jpg', cap: 'Seller dashboard with their own listings.' },
        { frame: 'browser', img: 'assets/img/ownify-home.jpg', cap: 'Home page.' }
      ],
      galleryNote: 'Screens from the app running locally, with test accounts and the sample listings it seeds on first start.',
    },
    {
      slug: 'perfume-price-analysis', no: '06', name: 'Perfume Price Analysis', alias: 'Exploratory data analysis',
      category: 'Data', tags: ['Data'], status: 'Completed', year: '',
      room: 'studio',
      note: 'Built during my studies to learn and strengthen my software foundations.',
      kicker: 'What a bottle costs, and why',
      intro: 'An exploratory analysis of 2,000 eBay perfume listings from a Kaggle dataset — brands, data quality, listing trends, prices, outliers and the words sellers use — presented in a 17-slide report.',
      role: 'Price and numerical analysis',
      stack: ['Python', 'pandas', 'Matplotlib', 'seaborn'],
      repo: 'https://github.com/melikeisil/perfume-price-analysis',
      hero: { type: 'poster', img: 'assets/img/perfume-poster.jpg' },
      cover: { img: 'assets/img/pf-art.jpg' },
      palette: { bg: '#0b0a08', ink: '#F1E7D6', accent: '#E9C34A' },
      overview: 'Two Kaggle CSV files of eBay perfume listings (1,000 men’s, 1,000 women’s) with ten features such as brand, title, type, price, units sold, availability and last-updated date. The work moves from univariate to multivariate analysis, twelve analyses in all.',
      problem: 'Which brands dominate the listings? How clean is the data? How are prices distributed, and do men’s and women’s perfumes differ? Does a higher price mean fewer sales? What do sellers put in their titles?',
      approach: 'Both files are loaded with pandas, tagged with a gender column and combined into one 2,000-row table. Each question gets its own technique — bar charts, a missing-value chart, a time trend, a correlation heatmap, histogram, box and violin plots, a scatter plot, a grouped bar chart, a treemap, a point plot and a word cloud — and every chart is written up with its technique, variable type and key insights.',
      features: ['Brands: Giorgio Armani leads with 72 listings, then Dolce & Gabbana (62) and Yves Saint Laurent (55)', 'Data quality: available has 242 missing values, lastUpdated 126', 'Listing activity rises sharply after 20 May 2024', 'Correlation: available–sold 0.28, price–sold −0.09', 'Prices are right-skewed; 90 high-price outliers above $102.02', 'Men’s listings are slightly pricier: mean $46.48 vs $39.89', 'Brand × gender split, market-share treemap, pricing by brand and a title word cloud'],
      arch: { chain: ['Kaggle CSVs (2 × 1,000 listings)', 'pandas — load, tag gender, combine', '12 analyses'], hub: 1, branches: ['17-slide presentation (PDF)', 'Written summary (Markdown)'] },
      archNote: 'From the repository and the project presentation.',
      galleryNote: 'Slides from the project presentation in the repository.',
      gallery: [
        { frame: 'slide', img: 'assets/img/pf-slide-01.jpg', cap: 'Cover' },
        { frame: 'slide', img: 'assets/img/pf-slide-05.jpg', cap: 'Brand analysis — top 10 brands' },
        { frame: 'slide', img: 'assets/img/pf-slide-06.jpg', cap: 'Missing value analysis' },
        { frame: 'slide', img: 'assets/img/pf-slide-07.jpg', cap: 'Listing trend over time' },
        { frame: 'slide', img: 'assets/img/pf-slide-08.jpg', cap: 'Correlation heatmap' },
        { frame: 'slide', img: 'assets/img/pf-slide-11.jpg', cap: 'Price by gender — violin plot' },
        { frame: 'slide', img: 'assets/img/pf-slide-13.jpg', cap: 'Brand segmentation and gender focus' },
        { frame: 'slide', img: 'assets/img/pf-slide-14.jpg', cap: 'Top 10 brands and market share' },
        { frame: 'slide', img: 'assets/img/pf-slide-15.jpg', cap: 'Pricing strategy by brand' },
        { frame: 'slide', img: 'assets/img/pf-slide-16.jpg', cap: 'Title keyword analysis' },
        { frame: 'slide', img: 'assets/img/pf-slide-17.jpg', cap: 'Conclusion' }
      ]
    },
    {
      slug: 'school-management-system', no: '07', name: 'School Management', alias: 'Student information system',
      category: 'Web', tags: ['Web', 'Backend'], status: 'Completed', year: '',
      room: 'studio',
      note: 'Built during my studies to learn and strengthen my software foundations.',
      kicker: 'Where it started: a whole school in PHP',
      intro: 'A web-based student information system with separate student, lecturer and admin panels for courses, grades and weekly attendance.',
      role: '',
      stack: ['PHP', 'MySQL', 'HTML', 'CSS', 'Docker'],
      repo: 'https://github.com/melikeisil/school-management-system',
      hero: { type: 'poster', img: 'assets/img/school-poster.jpg' },
      cover: { img: 'assets/img/school-admin.jpg' },
      palette: { bg: '#E8DFD0', ink: '#211B1B', accent: '#642F3C', light: true },
      overview: 'A university course project I later went back to and hardened: every page now checks the session and role, passwords are hashed, queries are prepared, output is escaped and forms carry CSRF tokens. It runs with Docker Compose on fictional demo data.',
      problem: 'Course, grade and attendance data for students, lecturers and administrators in one place.',
      approach: 'Server-rendered PHP pages over a MySQL database, with role-based sessions for each user type and a shared layer for the database, escaping, CSRF and access checks.',
      features: ['Student dashboard: grades, absences and letter grades for every course', 'Lecturer view: only their own course, score and weekly attendance updates', 'Admin panel: add students with their own login, edit, delete', 'Grade = 40% midterm + 60% final, mapped to AA–FF'],
      arch: { chain: ['Browser', 'PHP pages + role-based sessions', 'MySQL'], hub: 1, branches: ['Docker Compose (Apache + MySQL)'] },
      archNote: 'From the repository README.',
      galleryNote: 'Screens from the app running locally with Docker Compose. Every name in the demo data is fictional.',
      gallery: [
        { frame: 'browser', img: 'assets/img/school-admin.jpg', cap: 'Admin — course overview' },
        { frame: 'browser', img: 'assets/img/school-lecturer.jpg', cap: 'Lecturer — own course' },
        { frame: 'browser', img: 'assets/img/school-student-c.jpg', cap: 'Student — grades' },
        { frame: 'browser', img: 'assets/img/school-login.jpg', cap: 'Student login' }
      ]
    }
  ],

  chapters: [
    { slug: 'work', href: '#/work', name: 'Work', line: 'Software, systems and the backends behind them.' },
    { slug: 'sound', href: '#/chapter/sound', page: true, teaser: 'vinyl', name: 'Sound', line: 'A listening log in three sides — one for each of my boards.', note: 'Three moods from my boards, and the songs I play for each.' },
    { slug: 'photographs', href: '#/chapter/photographs', page: true, teaser: 'photo', name: 'Visual diary', line: 'Photographs I take, visual notes, cameras and film.', note: 'Photographs I took myself — cats, coastlines, city light and the small things I stop for.' },
    { slug: 'moodboards', href: '#/chapter/moodboards', page: true, tone: 'light', teaser: 'board', real: true, name: 'Moodboards', line: 'Fashion, colour, texture and cover design boards.', note: 'Boards I put together on Pinterest and for my own projects.' },
    { slug: 'studies', href: '#/chapter/studies', page: true, tone: 'light', teaser: 'paper', name: 'Visual studies', line: 'Drawings, digital illustration, typography and small design experiments.', note: 'Drawings and digital illustrations, made for no reason but to make them.' },
    { slug: 'archive', href: '#/archive', name: 'Archive', line: 'Education, experience, skills and experiments.' }
  ],

  marquee: ['Mobile', 'Backend', 'Product & UI', 'Data', 'AI', 'Music', 'Fashion', 'Photography', 'Film'],

  /* Sound — only Melike's own picks. Leave empty until she sends them.
     { title: 'Album or track', artist: 'Artist', type: 'Album' | 'Track' | 'Playlist', note: 'one short personal line',
       spotify: 'https://open.spotify.com/…', youtube: 'https://youtube.com/…', img: 'assets/img/…jpg' (optional cover) } */
  listening: [],
  /* Sound — one shelf per moodboard. Tracks Melike chose / approved from her Spotify. Add 'playlist: { name, url, count }' to a shelf to link a public playlist;
     'also' lists artists she follows or named. t/a are shown as-is (never translated). */
  sound: [
    {
      "board": "Night out",
      "img": "assets/img/mb-night-out.jpg",
      "label": "#F06FA4",
      "note": "Bass-heavy, late and loud — for getting ready and heading out.",
      "lead": {
        "t": "BANDIT",
        "a": "Don Toliver",
        "url": "https://open.spotify.com/track/0PHrcmOtDE89ew4vVEaD7S"
      },
      "tracks": [
        {
          "t": "Timeless",
          "a": "The Weeknd, Playboi Carti",
          "url": "https://open.spotify.com/track/1Es7AUAhQvapIcoh3qMKDL"
        },
        {
          "t": "SICKO MODE",
          "a": "Travis Scott",
          "url": "https://open.spotify.com/track/2xLMifQCjDGFmkHkpNLD9h"
        },
        {
          "t": "DIE TRYING",
          "a": "PARTYNEXTDOOR, Drake, Yebba",
          "url": "https://open.spotify.com/track/0NUqi0ps17YpLUC3kgsZq0"
        },
        {
          "t": "ALL THE LOVE",
          "a": "Kanye West, Andre Troutman",
          "url": "https://open.spotify.com/track/2SjnvpedDUU0Ga69bxnoCa"
        },
        {
          "t": "Too Many Nights",
          "a": "Metro Boomin, Future, Don Toliver",
          "url": "https://open.spotify.com/track/2Hh3ETdQKrmSI3QS0hme7g"
        },
        {
          "t": "Moth To A Flame",
          "a": "Swedish House Mafia, The Weeknd",
          "url": "https://open.spotify.com/track/1S9DHKpS73KFVN7nnIql3f"
        },
        {
          "t": "You",
          "a": "Don Toliver, Travis Scott",
          "url": "https://open.spotify.com/track/4qS2KPWvsQzLvRa9oCHw41"
        },
        {
          "t": "4 Raws",
          "a": "EsDeeKid",
          "url": "https://open.spotify.com/track/554qQSs9lpRVq6TlaaiIKT"
        },
        {
          "t": "Kiss It Better",
          "a": "Rihanna",
          "url": "https://open.spotify.com/track/0UHB9METy4VCXNgkcGqHqS"
        }
      ],
      "also": [
        {
          "name": "Future",
          "url": "https://open.spotify.com/artist/1RyvyyTE3xzB2ZywiAwp0i"
        },
        {
          "name": "Kendrick Lamar",
          "url": "https://open.spotify.com/artist/2YZyLoL8N0Wb9xBt1NhZWg"
        },
        {
          "name": "Gunna",
          "url": "https://open.spotify.com/artist/2hlmm7s2ICUX0LVIhVFlZQ"
        },
        {
          "name": "21 Savage",
          "url": "https://open.spotify.com/artist/1URnnhqYAYcrqrcwql10ft"
        },
        {
          "name": "A$AP Rocky",
          "url": "https://open.spotify.com/artist/13ubrt8QOOCPljQ2FL1Kca"
        },
        {
          "name": "Chris Brown",
          "url": "https://open.spotify.com/artist/7bXgB6jMjp9ATFy66eO08Z"
        },
        {
          "name": "Lil Tecca",
          "url": "https://open.spotify.com/artist/4Ga1P7PMIsmqEZqhYZQgDo"
        },
        {
          "name": "Yeat",
          "url": "https://open.spotify.com/artist/3qiHUAX7zY4Qnjx8TNUzVx"
        }
      ]
    },
    {
      "board": "Blue hour",
      "img": "assets/img/mb-blue-hour.jpg",
      "label": "#3D6FD8",
      "note": "Slow, hazy and cinematic — for the hour after sunset.",
      "lead": {
        "t": "The Abyss",
        "a": "The Weeknd, Lana Del Rey",
        "url": "https://open.spotify.com/track/5ZDKPFRZC6QlJpf8bCIXTs"
      },
      "tracks": [
        {
          "t": "Poison",
          "a": "Brent Faiyaz",
          "url": "https://open.spotify.com/track/5NijSs5dAwaIybq1GaRTIe"
        },
        {
          "t": "Low",
          "a": "SZA",
          "url": "https://open.spotify.com/track/2GAhgAjOhEmItWLfgisyOn"
        },
        {
          "t": "Better",
          "a": "Khalid",
          "url": "https://open.spotify.com/track/4T3fNx3CgwDRRYgmFCbD4J"
        },
        {
          "t": "Softcore",
          "a": "The Neighbourhood",
          "url": "https://open.spotify.com/track/2K7xn816oNHJZ0aVqdQsha"
        },
        {
          "t": "Passionfruit",
          "a": "Drake",
          "url": "https://open.spotify.com/track/5mCPDVBb16L4XQwDdbRUpz"
        },
        {
          "t": "luther",
          "a": "Kendrick Lamar, SZA",
          "url": "https://open.spotify.com/track/45J4avUb9Ni0bnETYaYFVJ"
        },
        {
          "t": "ROLLING STONE",
          "a": "Brent Faiyaz",
          "url": "https://open.spotify.com/track/0e0JshRej2NwT7jahEmv52"
        },
        {
          "t": "M a k e I t T o T h e M o r n i n g",
          "a": "PARTYNEXTDOOR",
          "url": "https://open.spotify.com/track/12VH4g5pTMZmrUVzfJq7F7"
        },
        {
          "t": "Sweater Weather",
          "a": "The Neighbourhood",
          "url": "https://open.spotify.com/track/2QjOHCTQ1Jl3zawyYOpxh6"
        },
        {
          "t": "Afterthought",
          "a": "Joji, BENEE",
          "url": "https://open.spotify.com/track/4G9hlKVIwuWE8qpW2UQpV3"
        },
        {
          "t": "Formula",
          "a": "Labrinth",
          "url": "https://open.spotify.com/track/6EtKlIQmGPB9SX8UjDJG5s"
        }
      ],
      "also": [
        {
          "name": "Harry Styles",
          "url": "https://open.spotify.com/artist/6KImCVD70vtIoJWnq6nGn3"
        },
        {
          "name": "Frank Ocean",
          "url": "https://open.spotify.com/artist/2h93pZq0e7k5yf4dywlkpM"
        },
        {
          "name": "Tame Impala",
          "url": "https://open.spotify.com/artist/5INjqkS1o8h1imAzPqGZBb"
        },
        {
          "name": "Lana Del Rey",
          "url": "https://open.spotify.com/artist/00FQb4jTyendYWaN8pK0wa"
        },
        {
          "name": "Cigarettes After Sex",
          "url": "https://open.spotify.com/artist/1QAJqy2dA3ihHBFIHRphZj"
        }
      ]
    },
    {
      "board": "Off duty",
      "img": "assets/img/mb-off-duty.jpg",
      "label": "#C9D94A",
      "note": "Loud pop for days with no plans — “Girl, be too much”, in songs.",
      "lead": {
        "t": "Sports car",
        "a": "Tate McRae",
        "url": "https://open.spotify.com/track/2zOmS55knKWSgScYPTNmGQ"
      },
      "tracks": [
        {
          "t": "Training Season",
          "a": "Dua Lipa",
          "url": "https://open.spotify.com/track/5b5cPscqVEMChvDqscVw26"
        },
        {
          "t": "make you mine",
          "a": "Madison Beer",
          "url": "https://open.spotify.com/track/48vIfHaK7by6x0T6ucpODL"
        },
        {
          "t": "Love Me Back",
          "a": "Trinidad Cardona, Robinson",
          "url": "https://open.spotify.com/track/5ZF6l3xKi3m6YK2dDXAsR5"
        },
        {
          "t": "Truth or Dare",
          "a": "Tyla",
          "url": "https://open.spotify.com/track/7axl6v0Yv4ksLVMt6XItpc"
        },
        {
          "t": "Rockstar",
          "a": "LISA",
          "url": "https://open.spotify.com/track/6vvPecFTmWxDfEJ6cYT1wa"
        },
        {
          "t": "Candy",
          "a": "Doja Cat",
          "url": "https://open.spotify.com/track/1VJwtWR6z7SpZRwipI12be"
        },
        {
          "t": "like JENNIE",
          "a": "JENNIE",
          "url": "https://open.spotify.com/track/0fK7ie6XwGxQTIkpFoWkd1"
        },
        {
          "t": "2 On",
          "a": "Tinashe, ScHoolboy Q",
          "url": "https://open.spotify.com/track/3jVtllWS5CFFWLQng8sKsr"
        },
        {
          "t": "Genie In a Bottle",
          "a": "Christina Aguilera",
          "url": "https://open.spotify.com/track/11mwFrKvLXCbcVGNxffGyP"
        },
        {
          "t": "Circus",
          "a": "Britney Spears",
          "url": "https://open.spotify.com/track/7jk7gqyEonmVVYahZN5zhW"
        }
      ],
      "also": [
        {
          "name": "Lady Gaga",
          "url": "https://open.spotify.com/artist/1HY2Jd0NmPuamShAr6KMms"
        },
        {
          "name": "Fergie",
          "url": "https://open.spotify.com/artist/3r17AfJCCUqC9Lf0OAc73G"
        },
        {
          "name": "Isabel LaRosa",
          "url": "https://open.spotify.com/artist/5arKwJZEvT5uKq4o0JfqR4"
        },
        {
          "name": "Billie Eilish",
          "url": "https://open.spotify.com/artist/6qqNVTkY8uBg9cP3Jd7DAH"
        },
        {
          "name": "KATSEYE",
          "url": "https://open.spotify.com/artist/3c0gDdb9lhnHGFtP4prQpn"
        }
      ]
    }
  ],


  /* Moodboards — the first is real (Stil & Müzik). Add Pinterest boards as
     { title: 'Real board title', url: 'https://pinterest.com/…', img: 'assets/img/…jpg' (preview Melike provides), cap: 'short note', source: 'Pinterest board by Melike Işıl Utal' } */
  moodboards: [
    { title: 'Night out', img: 'assets/img/mb-night-out.jpg', tall: true, cap: 'Leopard print, chrome, red lips and an espresso martini.' },
    { title: 'Blue hour', img: 'assets/img/mb-blue-hour.jpg', tall: true, cap: 'Cobalt and turquoise against brown: tiles, lilies, sea and lemon.' },
    { title: 'Off duty', img: 'assets/img/mb-off-duty.jpg', tall: true, cap: 'Purple, lime and metallic blue, with loud accessories.' },
    { title: 'Stil & Müzik moodboard', img: 'assets/img/sm-moodboard.jpg', wide: true, cap: 'Day and night palettes, patterns and type for the app.' }
  ],

  /* Visual studies — Melike's own drawings and digital illustrations only.
     { title: '…', img: 'assets/img/…jpg', note: 'optional', alt: 'what the picture shows' } */
  studies: [],

  /* Visual diary — only photographs Melike took and chose to share. Show date/camera/note only if she gives them.
     { img: 'assets/img/…jpg', title: '', date: '', camera: '', note: '', alt: 'what the photo shows' } */
  diary: [
    {"img": "assets/img/diary-01.jpg", "thumb": "assets/img/diary-01-s.jpg", "w": 900, "h": 1347, "alt": "Self-portrait in a mirror, holding a camera, in a burgundy dress"},
    {"img": "assets/img/diary-10.jpg", "thumb": "assets/img/diary-10-s.jpg", "w": 844, "h": 1400, "alt": "A ship silhouetted against an orange sunset"},
    {"img": "assets/img/diary-07.jpg", "thumb": "assets/img/diary-07-s.jpg", "w": 900, "h": 1200, "alt": "A hot-air balloon glowing before dawn"},
    {"img": "assets/img/diary-29.jpg", "thumb": "assets/img/diary-29-s.jpg", "w": 900, "h": 405, "alt": "A record player among monstera plants on a café terrace"},
    {"img": "assets/img/diary-32.jpg", "thumb": "assets/img/diary-32-s.jpg", "w": 900, "h": 601, "alt": "A tortoiseshell cat against a red wall"},
    {"img": "assets/img/diary-19.jpg", "thumb": "assets/img/diary-19-s.jpg", "w": 900, "h": 1347, "alt": "Straw umbrellas and sun loungers on a quiet beach"},
    {"img": "assets/img/diary-28.jpg", "thumb": "assets/img/diary-28-s.jpg", "w": 630, "h": 1400, "alt": "Light beams falling over a stage at a night concert"},
    {"img": "assets/img/diary-16.jpg", "thumb": "assets/img/diary-16-s.jpg", "w": 792, "h": 1400, "alt": "A black cat on a windowsill, looking up"},
    {"img": "assets/img/diary-11.jpg", "thumb": "assets/img/diary-11-s.jpg", "w": 863, "h": 1400, "alt": "The city across the water at dusk, framed by branches"},
    {"img": "assets/img/diary-31.jpg", "thumb": "assets/img/diary-31-s.jpg", "w": 900, "h": 1200, "alt": "A lone sailboat on the open sea"},
    {"img": "assets/img/diary-40.jpg", "thumb": "assets/img/diary-40-s.jpg", "w": 900, "h": 1200, "alt": "A magnolia tree in bloom beside a duck pond"},
    {"img": "assets/img/diary-23.jpg", "thumb": "assets/img/diary-23-s.jpg", "w": 900, "h": 1200, "alt": "Two ducks walking across a lawn"},
    {"img": "assets/img/diary-30.jpg", "thumb": "assets/img/diary-30-s.jpg", "w": 710, "h": 1400, "alt": "A single lamp lighting a dark café with a brick wall"},
    {"img": "assets/img/diary-38.jpg", "thumb": "assets/img/diary-38-s.jpg", "w": 900, "h": 1200, "alt": "Ferries on the Golden Horn at sunset"},
    {"img": "assets/img/diary-06.jpg", "thumb": "assets/img/diary-06-s.jpg", "w": 900, "h": 1200, "alt": "A field of daisies seen from above"},
    {"img": "assets/img/diary-13.jpg", "thumb": "assets/img/diary-13-s.jpg", "w": 900, "h": 1363, "alt": "A piano under crystal wall lamps and a gilded mirror"},
    {"img": "assets/img/diary-09.jpg", "thumb": "assets/img/diary-09-s.jpg", "w": 630, "h": 1400, "alt": "A tabby cat with green eyes"},
    {"img": "assets/img/diary-05.jpg", "thumb": "assets/img/diary-05-s.jpg", "w": 900, "h": 601, "alt": "Boats in a turquoise bay below the mountains"},
    {"img": "assets/img/diary-12.jpg", "thumb": "assets/img/diary-12-s.jpg", "w": 900, "h": 804, "alt": "A palm tree and an orange tree on a terrace above the sea"},
    {"img": "assets/img/diary-34.jpg", "thumb": "assets/img/diary-34-s.jpg", "w": 900, "h": 1347, "alt": "A black-and-white cat on a train station machine"},
    {"img": "assets/img/diary-35.jpg", "thumb": "assets/img/diary-35-s.jpg", "w": 900, "h": 601, "alt": "A simit cart at Eminönü"},
    {"img": "assets/img/diary-02.jpg", "thumb": "assets/img/diary-02-s.jpg", "w": 630, "h": 1400, "alt": "Sunset over the sea, with ships on the horizon"},
    {"img": "assets/img/diary-36.jpg", "thumb": "assets/img/diary-36-s.jpg", "w": 900, "h": 601, "alt": "Snow-covered pines and a chalet at a ski resort"},
    {"img": "assets/img/diary-04.jpg", "thumb": "assets/img/diary-04-s.jpg", "w": 815, "h": 1400, "alt": "A black cat sitting on a patterned rug"},
    {"img": "assets/img/diary-37.jpg", "thumb": "assets/img/diary-37-s.jpg", "w": 900, "h": 1257, "alt": "Latte art in a glass on a wooden tray"},
    {"img": "assets/img/diary-41.jpg", "thumb": "assets/img/diary-41-s.jpg", "w": 630, "h": 1400, "alt": "An ancient mosaic portrait glowing in a dark museum"},
    {"img": "assets/img/diary-15.jpg", "thumb": "assets/img/diary-15-s.jpg", "w": 900, "h": 1200, "alt": "A yellow parasail behind a boat on deep blue water"},
    {"img": "assets/img/diary-42.jpg", "thumb": "assets/img/diary-42-s.jpg", "w": 900, "h": 1200, "alt": "A hot-air balloon basket in the snow at sunrise"},
    {"img": "assets/img/diary-44.jpg", "thumb": "assets/img/diary-44-s.jpg", "w": 630, "h": 1400, "alt": "A street sloping down to the sea at dusk"},
    {"img": "assets/img/diary-26.jpg", "thumb": "assets/img/diary-26-s.jpg", "w": 900, "h": 1200, "alt": "A gulet flying Turkish flags, heading toward the mountains"},
    {"img": "assets/img/diary-27.jpg", "thumb": "assets/img/diary-27-s.jpg", "w": 630, "h": 1400, "alt": "A spaniel resting on the pavement"},
    {"img": "assets/img/diary-17.jpg", "thumb": "assets/img/diary-17-s.jpg", "w": 900, "h": 1200, "alt": "Vintage travel posters on a brick wall"},
    {"img": "assets/img/diary-39.jpg", "thumb": "assets/img/diary-39-s.jpg", "w": 900, "h": 1347, "alt": "A cove beach seen through branches from the cliff"},
    {"img": "assets/img/diary-03.jpg", "thumb": "assets/img/diary-03-s.jpg", "w": 900, "h": 1200, "alt": "A wall covered in licence plates from around the world"},
    {"img": "assets/img/diary-18.jpg", "thumb": "assets/img/diary-18-s.jpg", "w": 883, "h": 1400, "alt": "A rainbow over the trees after the rain"},
    {"img": "assets/img/diary-22.jpg", "thumb": "assets/img/diary-22-s.jpg", "w": 900, "h": 1200, "alt": "A shop window full of handmade cowboy boots"},
    {"img": "assets/img/diary-21.jpg", "thumb": "assets/img/diary-21-s.jpg", "w": 900, "h": 601, "alt": "A rocky coastline with houses above the sea"},
    {"img": "assets/img/diary-08.jpg", "thumb": "assets/img/diary-08-s.jpg", "w": 900, "h": 1304, "alt": "Istanbul rooftops and the sea under a clear blue sky"},
    {"img": "assets/img/diary-33.jpg", "thumb": "assets/img/diary-33-s.jpg", "w": 900, "h": 601, "alt": "Cartoon and flower rings on a velvet tray"},
    {"img": "assets/img/diary-14.jpg", "thumb": "assets/img/diary-14-s.jpg", "w": 900, "h": 1347, "alt": "An old stone building with red window frames"},
    {"img": "assets/img/diary-24.jpg", "thumb": "assets/img/diary-24-s.jpg", "w": 900, "h": 1347, "alt": "A beach seen from behind sun hats"},
    {"img": "assets/img/diary-43.jpg", "thumb": "assets/img/diary-43-s.jpg", "w": 900, "h": 1200, "alt": "A carved passage in an underground city, lit amber"},
    {"img": "assets/img/diary-25.jpg", "thumb": "assets/img/diary-25-s.jpg", "w": 900, "h": 405, "alt": "An orange sunset under heavy clouds, between buildings"}
  ],

  /* Optional "things I'm curious about" — left empty on purpose. Nothing here is shown until it is filled. */
  curious: [],

  interests: ['Music discovery', 'Fashion and personal style', 'Photography', 'Vintage cameras', 'Moodboards', 'Magazines and editorial design', 'Beautiful objects', 'Creative digital experiences', 'Film', 'Books', 'Drawing', 'Pinterest boards'],

  experience: [
    { when: 'June 2026', what: 'B.Sc. Computer Engineering (English)', where: 'İstanbul Aydın University' },
    { when: 'Sep 2025 – Jan 2026', what: 'SAP ABAP intern — development, maintenance and debugging of SAP ERP applications', where: 'IC İbrahim Çeçen Yatırım Holding' },
    { when: 'Oct 2024 – Jan 2025', what: 'Software engineering intern — frontend development of web applications', where: 'Veribel Yazılım' }
  ],

  skills: [
    { group: 'Backend & software', items: ['Java', 'Spring Boot', 'Python', 'PHP', 'SQL'] },
    { group: 'Mobile', items: ['Kotlin / Android', 'Flutter', 'React Native / Expo'] },
    { group: 'Data, AI & IoT', items: ['Data analysis', 'FastAPI', 'LLM integration', 'MQTT / ESP32'] },
    { group: 'SAP', items: ['ABAP', 'ALV reports', 'Selection screens', 'Debugging'] },
    { group: 'Creative practice', items: ['Moodboards', 'Visual storytelling', 'Photography', 'UI design'] }
  ],


  credits: 'Atmosphere photographs: Unsplash (Mounzer, Raymond Petrik, KOBU Agency, Pirvu Alex, Andrea Cipriani). Stil & Müzik screens: Melike Işıl Utal; photobooth portraits from Unsplash (@nixiesh).'
};
