import { since, status } from "./release";
// Who runs this website and how to reach them, as the legal pages say it. The owner chose the
// project as the name on 2027-01-01; the contact is still to be confirmed.
const operator = "The FuzzyPeanut project",
  contact =
    "To reach us, open an issue in the FuzzyPeanut project on GitHub. Issues are public, so leave out private information.";
export const apps = [
  [
    "Mail",
    "Your inbox, without somebody else's business model.",
    "Read and send email using an existing mail provider. The native client is designed around IMAP and SMTP. FuzzyPeanut is not a mail server.",
    "Contacts can supply recipients and Files can provide attachments.",
  ],
  [
    "Calendar",
    "Make time for the things that matter.",
    "Plan appointments, organize events and coordinate schedules with the people you work or live with.",
    "Contacts can provide names and addresses for invitations.",
  ],
  [
    "Contacts",
    "Your people. Your address book.",
    "Keep personal and shared address books in the suite you run. Organize the people and groups you need to reach.",
    "Mail and Calendar can use the same contact information.",
  ],
  [
    "Files",
    "Store it, share it, own it.",
    "Organize files and decide who should have access. Keep the storage behind your workspace under your control.",
    "Documents, Spreadsheets and Presentations are designed to open and save work through Files.",
  ],
  [
    "Documents",
    "Write without the strings attached.",
    "Draft and edit text, from short letters to team reports, in a native word processor.",
    "Files provides a shared home for documents. Mail can use exported work as attachments.",
  ],
  [
    "Spreadsheets",
    "Crunch numbers, not subscription fees.",
    "Organize data in workbooks and use formulas to explore a budget, a forecast or a project plan.",
    "Files connects workbook storage to the rest of your office.",
  ],
  [
    "Presentations",
    "Make your point.",
    "Turn a proposal or lesson into a sequence of slides, edit the content and share the result.",
    "Files gives slide decks a place alongside related documents and spreadsheets.",
  ],
];
export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .replaceAll(" ", "-");
export const solutions = [
  [
    "Individuals",
    "Keep your inbox, address book and creative work on infrastructure you choose. Start with the applications you actually need.",
  ],
  [
    "Households",
    "Run a family workspace without mandatory subscriptions. Plan for shared calendars, private documents and a backup routine someone in the household can maintain.",
  ],
  [
    "Small businesses",
    "Bring correspondence and office work together without per-seat platform licensing. Add specialized tools as the business grows.",
  ],
  [
    "Education",
    "Build a workspace around your institution’s policies. An open platform gives teaching teams and IT staff room to adapt applications to their own courses.",
  ],
  [
    "Enterprises",
    since(
      "Keep control of infrastructure and data boundaries. Open standards and independently deployed services are design priorities. Evaluate interoperability, recovery and security before adopting the preview.",
      "Keep control of infrastructure and data boundaries. Open standards and independently deployed services are design priorities. Evaluate interoperability, recovery and security before adopting it.",
    ),
  ],
  [
    "Consultants",
    "Assemble installations for clients, offer migration and training, or run a managed hosting service. You can develop and sell proprietary applications alongside the free suite. For example, a contractor might commission a booking tool that works with Calendar. This is an illustrative use case.",
  ],
];
export const articles = [
  [
    "What is FuzzyPeanut?",
    "FuzzyPeanut is a free, open-source, self-hosted alternative to Google Workspace and Microsoft 365. It brings communication, file storage and native office tools together.",
    "Who runs it?",
    "You choose the hardware or hosting provider. You can operate it yourself or arrange for someone else to manage it.",
    since("Preview scope", "Where it stands"),
    since(
      "The project is in development. These guides explain the design. Detailed installation and compatibility guidance will follow.",
      "The first stable release is out. These guides explain the design. The installation guide and the release notes on GitHub have the details and the known limits.",
    ),
  ],
  [
    "Understanding the plugin ecosystem",
    "A plugin adds an application or provides a capability that other applications can discover. First-party applications use the same design.",
    "Shared capabilities",
    "An address book can provide contact information to more than one client. Each client can discover the capability without depending on a particular vendor.",
    "Independent distribution",
    "Developers can choose their own distribution model and license. Review the publisher, permissions and terms before trusting external software.",
  ],
  [
    "Self-hosting",
    "Self-hosting means you choose where the software runs and who operates it. You can delegate maintenance while retaining control over the hosting arrangement.",
    "Choosing a home",
    since(
      "Consider maintenance, connectivity and access to backups. Household hardware and hosted servers are design targets. Check qualification for your specific setup before use.",
      "You need a Linux computer with a 64-bit Intel or AMD processor and Docker Engine, or a single-node Kubernetes cluster. Keep it on a private network, and plan for maintenance and backups.",
    ),
    "Operator responsibilities",
    "Decide who applies updates, manages accounts and tests recovery. Keep a record of how to regain access if a machine fails.",
  ],
  [
    "Applications",
    since(
      "The native suite groups seven applications around communication and office work. Each is in development preview.",
      "The native suite groups seven applications around communication and office work. Every installation includes all seven.",
    ),
    "Communication",
    "Mail is a client for existing accounts. Contacts is designed to share address information with Mail and Calendar.",
    "Office work",
    "Files is the intended storage layer for Documents, Spreadsheets and Presentations. Each editor focuses on its own format and workflows.",
  ],
  [
    "Infrastructure concepts",
    "Hosting describes where workloads live. Orchestration describes how services run together. These are separate decisions.",
    "Service providers",
    "Identity, database and file storage services have distinct roles. A provider supplies a service through a defined interface. Specific combinations need compatibility checks.",
    "Optional inference",
    "AI is optional. Local and external inference are design choices subject to available integrations. Review what data would leave your environment.",
  ],
  [
    "Security principles",
    since(
      "Control over hosting comes with responsibility for the environment and its users. Treat the preview as software under evaluation.",
      "Control over hosting comes with responsibility for the environment and its users. Run FuzzyPeanut on a private network only. No person has done a security review yet.",
    ),
    "Access boundaries",
    "Limit access to the people and services that require it. Review external connections and the permissions requested by each plugin.",
    "Trust and recovery",
    "Review software provenance and plan for recovery before relying on a service. No security certification is implied.",
  ],
  [
    "Developer participation",
    "Start with a specific workflow and identify which data your application owns. Decide which capabilities it consumes and which it offers.",
    "Templates",
    "Rust, Python and TypeScript templates provide starting points. See the developer page for direct links.",
    "Contributing",
    "Explain the need, describe the expected behavior and share reproducible examples. Remove credentials and private data from reports.",
  ],
];
export const sections: Record<string, string[][]> = {
  marketplace: [
    [
      "Community plugins",
      "Independent developers can extend the suite with new applications and shared capabilities.",
    ],
    [
      "Commercial plugins",
      "Developers can sell specialized software under their own terms. The first-party suite stays free and open source.",
    ],
    [
      "Infrastructure providers",
      "Provider plugins are designed to connect services such as identity and storage. Compatibility depends on each integration.",
    ],
    [
      "Independent distribution",
      "Publishers can distribute through their own repositories. A central storefront is optional.",
    ],
  ],
  build: [
    [
      "Choose your applications",
      "Start with the tools you need and see how they work together.",
    ],
    [
      "Choose where to run them",
      "Describe your hardware or hosted environment.",
    ],
    [
      "Configure infrastructure",
      "Choose services for identity, storage and networking.",
    ],
    [
      "Review your installation",
      "Check dependencies, compatibility and remaining operator tasks.",
    ],
    [
      "Get your installation command",
      "Copy the command to your server. It also names what the release cannot do yet and what is left to you.",
    ],
  ],
  developers: [
    [
      "Own your application",
      "Build an independent service in the language that fits the job. Plugin boundaries are designed around contracts, so your stack can differ from the platform’s.",
    ],
    [
      "Share capabilities",
      "Provide an address book, consume file storage or add a new workflow. Capability discovery lets applications work together without hardcoding each other.",
    ],
    [
      "Set your terms",
      "Publish open-source or proprietary software, run a private repository or sell directly. Build for a specific industry, from a workshop scheduling tool to a school resource planner.",
    ],
  ],
  community: [
    [
      "Discuss a feature",
      "Check existing issues and explain the problem you want to solve. Include a concrete use case.",
    ],
    [
      "Report a bug",
      "Include the affected application, version, expected behavior and steps to reproduce. Keep private information and security reports out of public issues.",
    ],
    [
      "Improve the guides",
      "Point out confusing language or suggest an example. Documentation contributions are as welcome as code.",
    ],
    [
      "Build the ecosystem",
      since(
        "Contribute to a native application, test a preview or design an independent plugin.",
        "Contribute to a native application, test a development release or design an independent plugin.",
      ),
    ],
  ],
  about: [
    [
      "Software freedom",
      "Read, adapt and share open-source software. Control where your data lives and who has access.",
    ],
    [
      "Practical self-hosting",
      "Build for the household. Accommodate the enterprise. Make operating the suite understandable at both scales.",
    ],
    [
      "Open standards",
      "Interoperability and portability help people move between applications and providers. Leaving should be a choice you can make.",
    ],
    [
      "Independent development",
      "Developers should be able to sell their own software and services without mandatory platform rent.",
    ],
  ],
  security: [
    [
      since("Preview status", "Private networks only"),
      since(
        "Use isolated evaluation environments and avoid sensitive production data. Security qualification is incomplete.",
        "AI agents reviewed the code of the seven applications. No person has done a security review yet. Until then, run FuzzyPeanut on a private network and do not open it to the internet. The findings are public in the project’s repository.",
      ),
    ],
    [
      "Design principles",
      "Limit application permissions, isolate service data and review outbound connections. Operators are responsible for the infrastructure they control.",
    ],
    [
      "Reporting concerns",
      "Check the affected project’s published security policy for private reporting instructions. Do not post vulnerability details or secrets in public issues.",
    ],
  ],
  privacy: [
    [
      "What this site stores",
      "The site uses no analytics, advertising or cookies of its own. Your theme and your installation plan stay in your browser. The plan is not sent to us. To remove both, clear the data of this site in your browser.",
    ],
    [
      "Who delivers this site",
      "Cloudflare delivers the pages for us. To do that and to protect the site, it processes technical data such as your IP address, the page you asked for and the kind of browser. It can set a cookie that it needs for protection. We keep no logs of visitors ourselves. Cloudflare’s own privacy policy is at cloudflare.com/privacypolicy.",
    ],
    [
      "Files and links that you share",
      "A downloaded blueprint can contain the names and addresses of your network. Keep it private. A share link contains only the profile and the applications that you chose.",
    ],
    [
      "Your own installation",
      "An installation of FuzzyPeanut belongs to whoever runs it. We have no access to it and receive none of its data. Ask its operator how your data is handled there.",
    ],
    [
      "Other websites",
      "Links lead to other websites, such as GitHub, which have privacy policies of their own. The installer is downloaded from GitHub.",
    ],
    ["Questions", `${operator} runs this site. ${contact}`],
  ],
  terms: [
    [
      "What this covers",
      `These terms cover this website only. ${operator} runs it. You may use it freely, without an account.`,
    ],
    [
      "The software",
      "FuzzyPeanut itself comes under the Apache License 2.0, which also says that it is provided without warranty. Plugins from others have licenses of their own.",
    ],
    [
      "No guarantee",
      "We try to keep this site correct, but we do not promise that it is complete, current or always available. Check the installation guide and the release notes before you install, and keep backups.",
    ],
    [
      "Liability",
      "As far as the law allows, we are not liable for damage from using this site. Rights that the law gives you and that cannot be excluded stay in force.",
    ],
    [
      "Changes",
      "We can change this site and these terms. The version that you see here applies.",
    ],
  ],
  licensing: [
    [
      "First-party software",
      "Original FuzzyPeanut software is offered under Apache-2.0. Consult the license included with each repository for authoritative terms.",
    ],
    [
      "Independent plugins",
      "Publishers may choose different licenses, including proprietary terms. Review these separately.",
    ],
  ],
  trademarks: [
    [
      "Name and logo",
      "FuzzyPeanut and the peanut logo stand for this project. The software license covers the code. It does not cover the name and the logo.",
    ],
    [
      "What you may do",
      "You may use the name to refer to the project: in an article, in a review, or to say that your plugin or service works with FuzzyPeanut. You may pass on unchanged releases under the name.",
    ],
    [
      "What needs permission",
      "Ask first before you use the name or the logo for a changed version, for a product, company or domain of your own, or in a way that looks as if the project supports or approves it.",
    ],
    ["Ask", contact],
  ],
  contact: [
    [
      "Project questions",
      "Find the relevant application or core project in the FuzzyPeanut organization. Check existing issues before opening a new one.",
    ],
    [
      "Sensitive matters",
      "Do not share confidential information in public reports. A general private contact address has not been published here.",
    ],
  ],
  faq: [
    [
      "Is FuzzyPeanut free?",
      "Yes. The native suite is free and open source. Hardware, hosting, professional services and independent plugins may have separate costs.",
    ],
    [
      "Do I need AI?",
      "No. Ordinary productivity workflows are designed to work without inference services.",
    ],
    [
      "Can I use my own hardware?",
      since(
        "That is a design goal. Compatibility depends on the current release and environment.",
        "Yes, if it runs Linux on a 64-bit Intel or AMD processor with Docker Engine. ARM64 computers, such as a Raspberry Pi, are not supported yet.",
      ),
    ],
    [
      "Is this production ready?",
      since(
        "No. The project is in development preview.",
        "It is the first stable release, for private networks. Read its known limits before you move your work to it, and keep backups. Do not open it to the internet: no person has done a security review yet.",
      ),
    ],
  ],
  releases: [
    [
      status,
      since(
        "Work is ongoing. Check upstream release notes for published artifacts and their limitations. No stable release is announced here.",
        "The first stable release of the seven applications. Read the release notes on GitHub for the requirements, the known limits and the way from a development release.",
      ),
    ],
  ],
  roadmap: [
    [
      "In development",
      since(
        "The native application suite and shared plugin architecture are in development preview.",
        "A security review by a person, a review with a screen reader, and sign-in with OAuth for public mail providers.",
      ),
    ],
    [
      "ARM64",
      "Releases run on 64-bit Intel and AMD computers only. Support for ARM64, such as a Raspberry Pi, is paused.",
    ],
    [
      "Longer term",
      "Additional deployment qualification and detailed technical guides will follow engineering validation. No delivery dates are promised.",
    ],
  ],
};
export const headings: Record<string, string[]> = {
  applications: [
    "Applications",
    "Seven native applications. One self-hosted workspace.",
  ],
  marketplace: [
    "Marketplace",
    "Explore native applications and assemble your self-hosted workspace.",
  ],
  build: [
    "Build Your FuzzyPeanut",
    "Choose your applications, plan your infrastructure and get the command that installs it.",
  ],
  solutions: [
    "Solutions",
    "From a desk at home to an organization with its own infrastructure team.",
  ],
  developers: ["Developers", "Build the missing piece. Ship it on your terms."],
  community: ["Community", "Help shape a workspace worth running."],
  about: [
    "About",
    "Productivity software shouldn’t cost you control of your infrastructure, data or business.",
  ],
  security: [
    "Security",
    since(
      "Understand the boundaries of the development preview.",
      "Understand what this release protects, and what it does not.",
    ),
  ],
  privacy: ["Privacy", "How this website handles information."],
  terms: ["Terms of service", "Using the FuzzyPeanut website."],
  licensing: ["Licensing", "Software freedom starts with clear terms."],
  trademarks: ["Trademarks", "Project identity and brand assets."],
  contact: ["Contact", "Reach the project through its public repositories."],
  faq: ["FAQ", "Frequently asked questions about FuzzyPeanut."],
  releases: ["Releases", "Follow the project’s release status."],
  roadmap: ["Roadmap", "Where the project is headed."],
  docs: [
    "Documentation",
    since(
      "Conceptual guides for the development preview.",
      "Conceptual guides to FuzzyPeanut.",
    ),
  ],
};
export const paths = [
  "",
  ...Object.keys(headings),
  ...Array.from({ length: 8 }, (_, i) => "build/" + (i + 1)),
  ...apps.map((a) => "applications/" + slug(a[0])),
  ...solutions.map((a) => "solutions/" + slug(a[0])),
  ...articles.slice(1).map((a) => "docs/" + slug(a[0])),
];
export const org = "https://github.com/fuzzypeanut";
