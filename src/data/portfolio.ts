export interface EntryLink {
  label: string;
  href: string;
}

export interface PortfolioEntry {
  id: string;
  title: string;
  kind: string;
  blurb: string;
  points?: string[];
  status: string;
  tags: string[];
  related?: string;
  links?: EntryLink[];
  graphRepo?: string;
  customGraph?: 'velocity' | 'languages';
}

export interface CategoryGroup {
  id: string;
  label: string;
  entries: PortfolioEntry[];
}

export const PROFILE = {
  name: 'Pratham Kamthan',
  role: 'AI Engineer / Systems Builder',
  mascot: '/mascot.jpg',
  about:
    'I build products around AI models, covering the UI, APIs, data flows, and infrastructure they need in production. Most of my work is in TypeScript, Go, and Python. Outside work I spend time on Linux, 3D modelling, and security bugs.',
  github: 'https://github.com/rudy128',
  linkedin: 'https://www.linkedin.com/in/pratham-kamthan/',
  x: 'https://x.com/rud3us128',
  email: 'rudeus@rudeus.space',
  website: 'https://rudeus.in',
};

export const CATEGORIES: CategoryGroup[] = [
  {
    id: 'projects',
    label: 'Projects',
    entries: [
      {
        id: 'cefense',
        title: 'Cefense',
        kind: 'AI application security',
        blurb:
          'AI application security platform combining static analysis, dynamic testing, and agentic attack simulation against real codebases.',
        points: [
          'Built Go and Python backend services with organization-level multi-tenancy, RBAC, WorkOS auth, Supabase PostgreSQL, ChromaDB, and DeepSeek.',
          'Ran isolated async scans on Google Cloud Run Jobs, cutting per-scan cost from ~$1,000 to ~$10 and overall cloud spend by 35%.',
          'Benchmarked against Semgrep and Claude Code on NodeGoat, SecBench.js, and VAmPI while supporting 100 free-tier users and 8 enterprise organizations.',
        ],
        status: 'Shipped · 100 free-tier, 8 enterprise',
        tags: ['Go', 'Python', 'PostgreSQL', 'ChromaDB', 'DeepSeek', 'WorkOS', 'Cloud Run Jobs'],
        related: 'Next.js DNS Rebinding PoC, IndieRise',
        links: [{ label: 'Website', href: 'https://cefense.com' }],
        graphRepo: 'cefense',
      },
      {
        id: 'indierise',
        title: 'IndieRise',
        kind: 'AI media infrastructure',
        blurb:
          'Backend and AI generation pipelines powering an image and video generation platform at 3.5M+ weekly API write requests.',
        points: [
          'Built TypeScript and Bun batch-writing services and REST APIs with WorkOS OAuth, running in production with zero downtime.',
          'Integrated FAL image and video APIs behind LLM prompt-structuring and generation job orchestration.',
          'Built Python, Polars, and SQL ETL jobs pulling DB2 and SQL Server data for KPI reporting, deployed on AWS with Docker, Jenkins, and GitLab CI.',
        ],
        status: 'Production · SDE II',
        tags: ['TypeScript', 'Bun', 'FAL', 'LLMs', 'WorkOS', 'Polars', 'AWS', 'Docker'],
        related: 'Cefense, Adaptive Streaming',
        links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/pratham-kamthan/' }],
      },
      {
        id: 'fleetrr',
        title: 'Fleetrr',
        kind: 'Multi-vendor commerce',
        blurb:
          'Multi-vendor commerce and delivery platform built as a Turborepo monorepo with client, vendor, rider, and admin apps.',
        points: [
          'Built Next.js and Firebase flows covering storefront search, vendor inventory management, order routing, and live delivery maps.',
          'Shared Firebase hooks, TypeScript configs, and TanStack Query state across workspace packages.',
        ],
        status: 'Shipped',
        tags: ['Next.js', 'Turborepo', 'Firebase', 'TanStack Query', 'TypeScript'],
        related: 'Forgebyte Solutions, Adaptive Streaming',
        links: [{ label: 'Website', href: 'https://www.fleetrr.in' }],
        graphRepo: 'fleetrr',
      },
      {
        id: 'adaptive-streaming',
        title: 'Adaptive Streaming',
        kind: 'Video infrastructure',
        blurb:
          'Video streaming app with HLS bitrate encoding, live viewer counts over WebSockets, and an admin analytics view.',
        points: [
          'FFmpeg transcodes uploads into multi-bitrate HLS segments and stores them in S3-compatible object storage.',
          'An Express API pushes concurrent viewer counts and playback events over WebSockets to the React admin panel.',
          'Redis handles live session counters while PostgreSQL stores video metadata and playback logs.',
        ],
        status: 'Shipped',
        tags: ['React', 'Express', 'FFmpeg', 'Redis', 'WebSockets'],
        related: 'Realtime Chat Hub, IndieRise',
        links: [
          { label: 'Live App', href: 'https://adaptive-streaming-platform.vercel.app' },
          { label: 'GitHub', href: 'https://github.com/rudy128/adaptive-streaming-platform' },
        ],
        graphRepo: 'adaptive-streaming-platform',
      },
      {
        id: 'mind-companion',
        title: 'M.I.N.D Companion',
        kind: 'Embedded firmware',
        blurb:
          'Wearable distress-detection system that reads heart rate and behavioural signals in real time.',
        points: [
          'Runs C++ signal filtering on hardware to flag stress spikes before the user has to ask for help.',
          'Most of the commit history went into smoothing noisy heart-rate readings and keeping sensor telemetry stable.',
        ],
        status: 'Prototype',
        tags: ['C++', 'Embedded', 'Signal Processing', 'Realtime'],
        related: 'Adaptive Streaming',
        links: [{ label: 'GitHub', href: 'https://github.com/rudy128/mind-companion' }],
        graphRepo: 'mind-companion',
      },
      {
        id: 'telegram-client',
        title: 'Telegram Media Bot',
        kind: 'Go concurrency',
        blurb:
          'MTProto media downloader built in Go on top of gotd/td.',
        points: [
          'Listens to specific chats or channels and saves photos and videos locally with concurrent workers.',
          'Waits for active downloads to finish on shutdown so files do not get truncated.',
        ],
        status: 'Shipped',
        tags: ['Go', 'MTProto', 'Concurrency', 'CLI'],
        related: 'YODOQ, P2P File Transfer',
        links: [{ label: 'GitHub', href: 'https://github.com/rudy128/telegram-client' }],
        graphRepo: 'telegram-client',
      },
      {
        id: 'go-webserver',
        title: 'Realtime Chat Hub',
        kind: 'Go networking',
        blurb:
          'Room-based Go WebSocket server paired with a Next.js TypeScript frontend.',
        points: [
          'A single hub goroutine owns the room map and routes traffic through register, unregister, and broadcast channels.',
          'Rooms only allocate state once a client hits /ws/joinRoom.',
        ],
        status: 'Shipped',
        tags: ['Go', 'WebSockets', 'Next.js', 'TypeScript'],
        related: 'Adaptive Streaming, P2P File Transfer',
        links: [{ label: 'GitHub', href: 'https://github.com/rudy128/go-webserver' }],
        graphRepo: 'go-webserver',
      },
      {
        id: 'p2p-go',
        title: 'P2P File Transfer',
        kind: 'Networking CLI',
        blurb:
          'Small Go CLI for sending files directly between two machines without a relay server.',
        points: [
          'Splits sending and receiving into direct TCP streams with minimal code and no external dependencies.',
        ],
        status: 'Shipped',
        tags: ['Go', 'CLI', 'Networking', 'P2P'],
        related: 'Realtime Chat Hub, YODOQ',
        links: [{ label: 'GitHub', href: 'https://github.com/rudy128/p2p-go' }],
        graphRepo: 'p2p-go',
      },
    ],
  },
  {
    id: 'explorations',
    label: 'Explorations',
    entries: [
      {
        id: 'yodoq',
        title: 'YODOQ',
        kind: 'Fault-tolerant queue',
        blurb:
          'In-memory Go job queue built to survive worker crashes and dropped acks without losing jobs.',
        points: [
          'Implements enqueue, lease, ack, and fail, re-leasing expired jobs when a worker dies mid-flight.',
          'Tested against a fault runner that cranks up crash and dropped-ack rates while checking for lost work and bounded duplicates.',
        ],
        status: 'Active',
        tags: ['Go', 'Queues', 'Concurrency', 'Fault Testing'],
        related: 'Telegram Media Bot, P2P File Transfer',
        links: [{ label: 'GitHub', href: 'https://github.com/rudy128/yodoq' }],
        graphRepo: 'yodoq',
      },
      {
        id: 'nextjs-ssrf-poc',
        title: 'Next.js DNS Rebinding PoC',
        kind: 'Security research',
        blurb:
          'Offline Docker reproduction of an SSRF in the Next.js /_next/image endpoint on 16.4.0-canary.52.',
        points: [
          'Runs an unmodified production Next.js server alongside a custom DNS server inside a --network none container.',
          'Verifies every DNS reply in the runner script so the rebinding transition reproduces the same way every run.',
        ],
        status: 'Published PoC',
        tags: ['Security', 'DNS Rebinding', 'SSRF', 'Next.js', 'Docker'],
        related: 'Cefense, SolidJS regressions',
        links: [
          {
            label: 'GitHub',
            href: 'https://github.com/rudy128/nextjs-image-optimizer-dns-rebinding-poc',
          },
        ],
        graphRepo: 'nextjs-image-optimizer-dns-rebinding-poc',
      },
      {
        id: 'solid-lazy-repro',
        title: 'SolidJS lazy() Regression',
        kind: 'Runtime bug repro',
        blurb:
          'Minimal repro where unmounting the first instance of a lazy() component leaves a surviving second instance blank.',
        points: [
          'Mounts two copies of the same lazy() component, unmounts the first at 50 ms, and resolves the module at 300 ms.',
          'Reproduces on Solid 1.9.14 through 1.9.18 while 1.9.13 renders the surviving card as expected.',
        ],
        status: 'Verified repro',
        tags: ['SolidJS', 'JavaScript', 'Runtime', 'Debugging'],
        related: 'SolidJS Transition OOM',
        links: [
          {
            label: 'Live Demo',
            href: 'https://rudy128.github.io/solid-lazy-first-dispose-repro/',
          },
          {
            label: 'GitHub',
            href: 'https://github.com/rudy128/solid-lazy-first-dispose-repro',
          },
        ],
        graphRepo: 'solid-lazy-first-dispose-repro',
      },
      {
        id: 'solid-oom-repro',
        title: 'SolidJS Transition OOM',
        kind: 'Memory bug repro',
        blurb:
          'Node 24 reproduction of heap growth during repeated startTransition updates while a Suspense resource stays pending.',
        points: [
          'Renders nested keyed <For> lists into jsdom with two live rows reusing four keys.',
          'Under a 96 MiB heap limit, V8 hits out-of-memory after roughly 11,000 to 12,000 updates, verified in CI.',
        ],
        status: 'Verified repro',
        tags: ['SolidJS', 'Memory', 'Node.js', 'Profiling'],
        related: 'SolidJS lazy() Regression',
        links: [
          {
            label: 'GitHub',
            href: 'https://github.com/rudy128/solid-transition-oom-repro',
          },
        ],
        graphRepo: 'solid-transition-oom-repro',
      },
    ],
  },
  {
    id: 'experience',
    label: 'Experience',
    entries: [
      {
        id: 'indierise-role',
        title: 'IndieRise Research Labs',
        kind: 'Software Development Engineer II',
        blurb:
          'Owned backend services, AI image and video generation pipelines, database architecture, and AWS deployments.',
        points: [
          'Built TypeScript and Bun batch-writing services processing 3.5M+ API write requests per week with zero downtime.',
          'Integrated FAL APIs with LLM prompt enhancement, WorkOS OAuth, and SQL/Polars ETL jobs pulling DB2 and SQL Server data.',
          'Containerized production workloads with Docker and automated deployments on AWS using Jenkins and GitLab CI.',
        ],
        status: 'Current · Chennai, India',
        tags: ['TypeScript', 'Bun', 'FAL', 'WorkOS', 'Polars', 'AWS', 'Docker'],
        related: 'IndieRise',
        links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/pratham-kamthan/' }],
      },
      {
        id: 'cefense-role',
        title: 'Cefense',
        kind: 'Chief Technology Officer',
        blurb:
          'Architected and built an AI application security platform for static, dynamic, and agentic codebase testing.',
        points: [
          'Built multi-tenant Go and Python services with RBAC, WorkOS auth, Supabase PostgreSQL, ChromaDB, and DeepSeek.',
          'Cut scan costs from ~$1,000 to ~$10 and overall cloud spend by 35% on Google Cloud Run Jobs, supporting 100 free-tier users and 8 enterprise orgs.',
        ],
        status: 'Past role',
        tags: ['Go', 'Python', 'Cloud Run Jobs', 'DeepSeek', 'WorkOS', 'SAST / DAST'],
        related: 'Cefense, Next.js DNS Rebinding PoC',
        links: [
          { label: 'Website', href: 'https://cefense.com' },
          { label: 'LinkedIn', href: 'https://www.linkedin.com/in/pratham-kamthan/' },
        ],
      },
      {
        id: 'forgebyte',
        title: 'Forgebyte Solutions',
        kind: 'Full-Stack Developer',
        blurb:
          'Contract full-stack work shipping multi-vendor web apps in Next.js, TypeScript, and Firebase.',
        points: [
          'Built Fleetrr, a multi-vendor commerce product with separate client, vendor, rider, and admin apps plus live delivery maps.',
        ],
        status: 'Contract',
        tags: ['Next.js', 'TypeScript', 'Firebase', 'TanStack Query'],
        related: 'Fleetrr',
        links: [
          { label: 'Fleetrr', href: 'https://www.fleetrr.in' },
          { label: 'LinkedIn', href: 'https://www.linkedin.com/in/pratham-kamthan/' },
        ],
      },
      {
        id: 'iit-madras',
        title: 'IIT Madras',
        kind: 'Education · B.S.',
        blurb:
          'Bachelor of Science from the Indian Institute of Technology, Madras.',
        points: [
          'Focused on computer science, data systems, and applied machine learning.',
        ],
        status: 'Alumnus',
        tags: ['Computer Science', 'Data Systems', 'Machine Learning'],
        links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/pratham-kamthan/' }],
      },
    ],
  },
  {
    id: 'activity',
    label: 'Activity',
    entries: [
      {
        id: 'github-velocity',
        title: 'Commit Velocity',
        kind: 'GitHub telemetry',
        blurb:
          '12-month contribution curve pulled straight from GitHub for @rudy128.',
        points: [
          '3,576 contributions across 291 active days with a 280-day streak and a 40-commit peak day.',
          'Switch between Cumulative and Weekly, or hover anywhere on the curve to read exact weekly totals.',
        ],
        status: 'Synced from GitHub',
        tags: ['3,576 Contributions', '280d Streak', '291 Active Days'],
        links: [{ label: 'GitHub Profile', href: 'https://github.com/rudy128' }],
        customGraph: 'velocity',
      },
      {
        id: 'language-footprint',
        title: 'Language Footprint',
        kind: 'Repository breakdown',
        blurb:
          'Primary language split across 52 original public repos and monthly contribution totals.',
        points: [
          'TypeScript and Python cover most AI product and API work, with Go for queues, bots, and networking tools.',
          'Includes embedded C++ work alongside security PoCs and framework bug reproductions.',
        ],
        status: '52 original public repos',
        tags: ['TypeScript', 'Python', 'JavaScript', 'Go', 'C++'],
        links: [{ label: 'Repositories', href: 'https://github.com/rudy128?tab=repositories' }],
        customGraph: 'languages',
      },
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    entries: [
      {
        id: 'reach-out',
        title: 'Contact',
        kind: 'How to reach me',
        blurb:
          'Building something with AI, realtime systems, or infrastructure? Send the context, the constraints, and what the product needs to do.',
        points: [
          'Open to engineering collaborations, consulting, and interesting systems work.',
          'Short, direct emails with a clear problem get the fastest reply.',
        ],
        status: 'SDE II at IndieRise · Chennai, India',
        tags: ['AI Systems', 'Full-Stack', 'Infrastructure', 'Consulting'],
        links: [
          { label: 'Email', href: 'mailto:rudeus@rudeus.space' },
          { label: 'GitHub', href: 'https://github.com/rudy128' },
          { label: 'LinkedIn', href: 'https://www.linkedin.com/in/pratham-kamthan/' },
          { label: 'X', href: 'https://x.com/rud3us128' },
        ],
      },
    ],
  },
];
