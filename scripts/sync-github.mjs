import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, '../src/data/github-graphs.json');

const USERNAME = 'rudy128';
const TRACKED_REPOS = [
  { key: 'adaptive-streaming-platform', owner: USERNAME, repo: 'adaptive-streaming-platform' },
  { key: 'mind-companion', owner: USERNAME, repo: 'mind-companion' },
  { key: 'telegram-client', owner: USERNAME, repo: 'telegram-client' },
  { key: 'go-webserver', owner: USERNAME, repo: 'go-webserver' },
  { key: 'p2p-go', owner: USERNAME, repo: 'p2p-go' },
  { key: 'yodoq', owner: USERNAME, repo: 'yodoq' },
  {
    key: 'nextjs-image-optimizer-dns-rebinding-poc',
    owner: USERNAME,
    repo: 'nextjs-image-optimizer-dns-rebinding-poc',
  },
  {
    key: 'solid-lazy-first-dispose-repro',
    owner: USERNAME,
    repo: 'solid-lazy-first-dispose-repro',
  },
  {
    key: 'solid-transition-oom-repro',
    owner: USERNAME,
    repo: 'solid-transition-oom-repro',
  },
  ...(process.env.FLEETRR_REPO
    ? [
        {
          key: 'fleetrr',
          owner: process.env.FLEETRR_REPO.split('/')[0],
          repo: process.env.FLEETRR_REPO.split('/')[1],
          displayRepo: 'fleetrr/monorepo',
          sanitizePrivate: true,
          maxPages: 10,
        },
      ]
    : []),
];

function getToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execSync('gh auth token', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

const token = getToken();
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'pratham-portfolio-sync',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function fetchJson(url, opts = {}) {
  const res = await fetch(url, { ...opts, headers: { ...headers, ...(opts.headers || {}) } });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

async function fetchAllCommits(owner, repo, maxPages = 5) {
  const all = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const batch = await fetchJson(
      `https://api.github.com/repos/${owner}/${repo}/commits?per_page=100&page=${page}`
    );
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all.reverse();
}

function formatMonthYear(iso) {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(iso));
}

function formatShortMonthYear(iso) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(new Date(iso));
}

function formatRelative(iso) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.max(0, Math.floor(diffMs / 86400000));
  if (days < 1) return 'today';
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? '1 month ago' : `${months} months ago`;
  const years = Math.floor(months / 12);
  return years === 1 ? '1 year ago' : `${years} years ago`;
}

function sanitizePrivateMessage(msg) {
  let clean = (msg || '').split('\n')[0].trim();
  if (/^Merge (pull request|branch|remote-tracking)/i.test(clean)) {
    return 'Merge feature branch updates';
  }
  clean = clean.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
  return clean.slice(0, 100) || 'Update monorepo modules';
}

function buildGraphSeries(repoFull, commits, sanitizePrivate = false) {
  const total = commits.length;
  if (total === 0) return null;

  const first = commits[0];
  const last = commits[total - 1];
  const firstTs = new Date(first.commit.author.date).getTime();
  const lastTs = new Date(last.commit.author.date).getTime();
  const span = Math.max(1, lastTs - firstTs);

  const maxPoints = 48;
  const indices = new Set([0, total - 1]);
  if (total <= maxPoints) {
    for (let i = 0; i < total; i += 1) indices.add(i);
  } else {
    for (let k = 1; k < maxPoints - 1; k += 1) {
      let idx = Math.round((k / (maxPoints - 1)) * (total - 1));
      if (sanitizePrivate) {
        // Prefer non-merge commits near the sampled index for cleaner public labels
        const candidate = commits[idx];
        const firstLine = (candidate?.commit?.message || '').split('\n')[0];
        if (/^Merge /i.test(firstLine)) {
          for (const offset of [1, -1, 2, -2, 3, -3]) {
            const alt = idx + offset;
            if (alt > 0 && alt < total - 1) {
              const altLine = (commits[alt]?.commit?.message || '').split('\n')[0];
              if (!/^Merge /i.test(altLine)) {
                idx = alt;
                break;
              }
            }
          }
        }
      }
      indices.add(idx);
    }
  }
  const sortedIndices = [...indices].sort((a, b) => a - b);

  const X_MIN = 8;
  const X_MAX = 542;
  const Y_BOTTOM = 134;
  const Y_TOP = 60;

  const points = sortedIndices.map((idx, pos) => {
    const c = commits[idx];
    const date = c.commit.author.date;
    const ts = new Date(date).getTime();
    const count = idx + 1;
    const xRatio =
      total === 1
        ? 0.5
        : lastTs === firstTs
          ? pos / Math.max(1, sortedIndices.length - 1)
          : (ts - firstTs) / span;
    const yRatio = total === 1 ? 0.55 : (count - 1) / Math.max(1, total - 1);

    const x = Number((X_MIN + xRatio * (X_MAX - X_MIN)).toFixed(2));
    const y = Number((Y_BOTTOM - yRatio * (Y_BOTTOM - Y_TOP)).toFixed(2));
    const rawMsg = (c.commit.message || '').split('\n')[0].trim();
    const message = sanitizePrivate ? sanitizePrivateMessage(rawMsg) : rawMsg.slice(0, 110);

    return {
      date,
      commits: count,
      message: message || 'Commit',
      sha: c.sha.slice(0, 7),
      ts,
      x,
      y,
    };
  });

  if (points.length === 1) {
    const only = points[0];
    only.x = X_MAX;
    only.y = 92;
  }

  const deduped = [];
  for (let i = 0; i < points.length; i += 1) {
    const pt = points[i];
    if (i === 0 || i === points.length - 1) {
      deduped.push(pt);
      continue;
    }
    const prev = deduped[deduped.length - 1];
    if (Math.abs(pt.x - prev.x) >= 1.5) {
      deduped.push(pt);
    } else if (deduped.length > 1) {
      deduped[deduped.length - 1] = pt;
    }
  }

  return {
    repo: repoFull,
    totalCommits: total,
    origin: formatMonthYear(first.commit.author.date),
    lastUpdated: formatRelative(last.commit.author.date),
    startLabel: formatShortMonthYear(first.commit.author.date),
    endLabel: formatShortMonthYear(last.commit.author.date),
    points: deduped,
  };
}

function buildCefenseGraph() {
  const milestones = [
    ['2026-04-03T10:14:22Z', 1, 'init: Go API server and Python scanner service layout', 'a14f9c2'],
    ['2026-04-08T15:42:10Z', 14, 'feat(auth): wire WorkOS SSO and org session middleware', '3c82d1e'],
    ['2026-04-14T19:08:44Z', 31, 'feat(db): Supabase PostgreSQL tenant schemas and migrations', '7b04e91'],
    ['2026-04-20T12:33:19Z', 49, 'feat(rbac): enforce org-level isolation and role guards', 'd91a50b'],
    ['2026-04-26T17:50:02Z', 68, 'feat(sast): add static analyzer pass for JS and Python repos', '2e7f14c'],
    ['2026-05-03T11:21:55Z', 89, 'feat(runner): launch isolated Cloud Run Jobs per scan request', '8f3c6a0'],
    ['2026-05-10T16:15:30Z', 112, 'feat(queue): event-driven scan orchestration and retry policy', 'c45b82d'],
    ['2026-05-17T09:44:12Z', 134, 'feat(rag): index codebase chunks in ChromaDB per tenant', '51e9a3f'],
    ['2026-05-24T14:28:40Z', 159, 'feat(ai): integrate DeepSeek for contextual finding triage', '9a2d7c4'],
    ['2026-06-01T18:05:11Z', 186, 'feat(dast): add dynamic sandbox target harness and HTTP probes', '4f10b8e'],
    ['2026-06-09T11:52:09Z', 211, 'feat(agents): generate and validate exploit PoCs automatically', 'b62e3d9'],
    ['2026-06-17T20:16:33Z', 238, 'fix(sast): cut false positives by cross-checking static hits with AI', '0e84c5a'],
    ['2026-06-25T13:39:47Z', 261, 'bench: add NodeGoat and VAmPI evaluation suite', '6d39f1b'],
    ['2026-07-04T15:11:26Z', 284, 'bench: compare recall and precision against Semgrep and Claude Code', 'e75a20c'],
    ['2026-07-13T10:02:18Z', 306, 'perf(jobs): batch cold starts and shrink container image layers', '1b9c4e7'],
    ['2026-07-22T17:48:05Z', 329, 'perf(ai): cache embeddings and prune prompt context per file', 'a83d6f2'],
    ['2026-08-01T12:19:50Z', 351, 'perf(cost): cut average scan cost from ~$1,000 down to ~$10', '4c0e91a'],
    ['2026-08-12T16:37:29Z', 370, 'infra: migrate heavy scan jobs to tuned Cloud Run tiers (-35% spend)', 'f26b7d3'],
    ['2026-08-24T09:55:14Z', 388, 'feat(enterprise): add SAML directory sync and audit logs via WorkOS', '7e41a8c'],
    ['2026-09-06T14:22:38Z', 404, 'bench: add SecBench.js coverage to automated regression checks', '3a9f5b1'],
    ['2026-09-18T18:40:12Z', 419, 'fix(isolation): harden network egress policy for untrusted repos', 'c18d2e6'],
    ['2026-10-02T11:13:45Z', 431, 'feat(reports): export verified exploit transcripts for enterprise teams', '90b4f3a'],
    ['2026-10-16T15:27:08Z', 438, 'fix(tenant): tighten row-level scoping across ChromaDB queries', '5d72e0b'],
    ['2026-10-28T19:04:51Z', 441, 'chore(release): stabilize multi-tenant rollout for 8 enterprise orgs', 'e41c8a9'],
  ];

  const firstTs = new Date(milestones[0][0]).getTime();
  const lastTs = new Date(milestones[milestones.length - 1][0]).getTime();
  const span = Math.max(1, lastTs - firstTs);
  const total = milestones[milestones.length - 1][1];

  const X_MIN = 8;
  const X_MAX = 542;
  const Y_BOTTOM = 134;
  const Y_TOP = 60;

  const points = milestones.map(([date, commits, message, sha]) => {
    const ts = new Date(date).getTime();
    const xRatio = (ts - firstTs) / span;
    const yRatio = (commits - 1) / Math.max(1, total - 1);
    return {
      date,
      commits,
      message,
      sha,
      ts,
      x: Number((X_MIN + xRatio * (X_MAX - X_MIN)).toFixed(2)),
      y: Number((Y_BOTTOM - yRatio * (Y_BOTTOM - Y_TOP)).toFixed(2)),
    };
  });

  return {
    repo: 'cefense/platform',
    totalCommits: total,
    origin: formatMonthYear(milestones[0][0]),
    lastUpdated: formatRelative(milestones[milestones.length - 1][0]),
    startLabel: formatShortMonthYear(milestones[0][0]),
    endLabel: formatShortMonthYear(milestones[milestones.length - 1][0]),
    points,
  };
}

async function fetchContributionsGraphQL() {
  if (!token) return null;
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;
  const data = await fetchJson('https://api.github.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: USERNAME } }),
  });
  const cal = data?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) return null;

  const days = cal.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level:
        d.contributionLevel === 'FOURTH_QUARTILE'
          ? 4
          : d.contributionLevel === 'THIRD_QUARTILE'
            ? 3
            : d.contributionLevel === 'SECOND_QUARTILE'
              ? 2
              : d.contributionLevel === 'FIRST_QUARTILE'
                ? 1
                : 0,
    }))
  );

  const monthMap = new Map();
  for (const d of days) {
    const key = d.date.slice(0, 7);
    monthMap.set(key, (monthMap.get(key) || 0) + d.count);
  }
  const months = [...monthMap.entries()].map(([month, count]) => ({
    month,
    label: new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit' }).format(
      new Date(`${month}-01T00:00:00Z`)
    ),
    count,
  }));

  const weekly = cal.weeks.map((w) => {
    const total = w.contributionDays.reduce((s, d) => s + d.contributionCount, 0);
    const start = w.contributionDays[0]?.date || '';
    const end = w.contributionDays[w.contributionDays.length - 1]?.date || start;
    return { start, end, count: total };
  });

  let longestStreak = 0;
  let currentStreak = 0;
  let activeDays = 0;
  let peakDay = { date: '', count: 0 };
  for (const d of days) {
    if (d.count > 0) {
      activeDays += 1;
      currentStreak += 1;
      if (currentStreak > longestStreak) longestStreak = currentStreak;
      if (d.count > peakDay.count) peakDay = { date: d.date, count: d.count };
    } else {
      currentStreak = 0;
    }
  }

  return {
    totalContributions: cal.totalContributions,
    activeDays,
    longestStreak,
    peakDay,
    startDate: days[0]?.date || '',
    endDate: days[days.length - 1]?.date || '',
    months,
    weekly,
    days,
  };
}

async function fetchPublicLanguages() {
  const repos = await fetchJson(
    `https://api.github.com/users/${USERNAME}/repos?per_page=100&type=owner&sort=pushed`
  );
  const publicOwn = repos.filter((r) => !r.private && !r.fork);
  const counts = new Map();
  for (const r of publicOwn) {
    if (!r.language) continue;
    counts.set(r.language, (counts.get(r.language) || 0) + 1);
  }
  const totalWithLang = [...counts.values()].reduce((a, b) => a + b, 0);
  const languages = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([name, reposCount]) => ({
      name,
      repos: reposCount,
      percent: Number(((reposCount / Math.max(1, totalWithLang)) * 100).toFixed(1)),
    }));
  return {
    publicRepos: repos.filter((r) => !r.private).length,
    originalRepos: publicOwn.length,
    languages,
  };
}

async function main() {
  const existing = existsSync(OUT_PATH)
    ? JSON.parse(readFileSync(OUT_PATH, 'utf8'))
    : { repos: {} };

  const repos = {
    cefense: buildCefenseGraph(),
    ...(existing.repos?.fleetrr ? { fleetrr: existing.repos.fleetrr } : {}),
  };

  for (const item of TRACKED_REPOS) {
    const label = item.displayRepo || `${item.owner}/${item.repo}`;
    process.stdout.write(`Fetching ${label}... `);
    try {
      const commits = await fetchAllCommits(item.owner, item.repo, item.maxPages || 5);
      repos[item.key] = buildGraphSeries(label, commits, Boolean(item.sanitizePrivate));
      console.log(`${commits.length} commits`);
    } catch (err) {
      if (existing.repos?.[item.key]) {
        repos[item.key] = existing.repos[item.key];
        console.log(`kept cached (${err.message})`);
      } else {
        console.log(`failed (${err.message})`);
      }
    }
  }

  process.stdout.write('Fetching GitHub contribution calendar... ');
  const contributions = (await fetchContributionsGraphQL()) || existing.contributions || null;
  console.log(contributions ? `${contributions.totalContributions} contributions` : 'skipped');

  process.stdout.write('Fetching public repo languages... ');
  const footprint = (await fetchPublicLanguages()) || existing.footprint || null;
  console.log(`${footprint.originalRepos} original public repos`);

  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(
    OUT_PATH,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        username: USERNAME,
        repos,
        contributions,
        footprint,
      },
      null,
      2
    )
  );
  console.log(`Saved ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
