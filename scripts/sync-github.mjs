import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, '../src/data/github-graphs.json');

const USERNAME = 'rudy128';
const TRACKED_REPOS = [
  'adaptive-streaming-platform',
  'mind-companion',
  'tokenx',
  'fast-chat',
  'flaneur',
  'zinikus',
  'telegram-client',
  'go-webserver',
  'p2p-go',
  'yodoq',
  'nextjs-image-optimizer-dns-rebinding-poc',
  'solid-lazy-first-dispose-repro',
  'solid-transition-oom-repro',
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
  // Oldest first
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

function buildGraphSeries(repoFull, commits) {
  const total = commits.length;
  if (total === 0) return null;

  const first = commits[0];
  const last = commits[total - 1];
  const firstTs = new Date(first.commit.author.date).getTime();
  const lastTs = new Date(last.commit.author.date).getTime();
  const span = Math.max(1, lastTs - firstTs);

  // Sample up to 48 points keeping endpoints
  const maxPoints = 48;
  const indices = new Set([0, total - 1]);
  if (total <= maxPoints) {
    for (let i = 0; i < total; i += 1) indices.add(i);
  } else {
    for (let k = 1; k < maxPoints - 1; k += 1) {
      indices.add(Math.round((k / (maxPoints - 1)) * (total - 1)));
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
    const message = (c.commit.message || '').split('\n')[0].trim().slice(0, 110);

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

  // Ensure single-commit repos still render a clean gentle baseline-to-point curve
  if (points.length === 1) {
    const only = points[0];
    only.x = X_MAX;
    only.y = 92;
  }

  // Collapse points that collide horizontally (< 1.5px apart) to keep curves crisp,
  // always keeping the first and last commits.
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
      // Replace previous non-origin point with the more recent commit in the same x bucket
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

  // Aggregate by month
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

  // Weekly velocity points for smooth curve (52-53 weeks)
  const weekly = cal.weeks.map((w) => {
    const total = w.contributionDays.reduce((s, d) => s + d.contributionCount, 0);
    const start = w.contributionDays[0]?.date || '';
    const end = w.contributionDays[w.contributionDays.length - 1]?.date || start;
    return { start, end, count: total };
  });

  // Compute streaks & peak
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
  const repos = {};
  for (const repo of TRACKED_REPOS) {
    process.stdout.write(`Fetching ${USERNAME}/${repo}... `);
    try {
      const commits = await fetchAllCommits(USERNAME, repo, 5);
      repos[repo] = buildGraphSeries(`${USERNAME}/${repo}`, commits);
      console.log(`${commits.length} commits`);
    } catch (err) {
      console.log(`failed (${err.message})`);
    }
  }

  process.stdout.write('Fetching GitHub contribution calendar... ');
  const contributions = await fetchContributionsGraphQL();
  console.log(contributions ? `${contributions.totalContributions} contributions` : 'skipped');

  process.stdout.write('Fetching public repo languages... ');
  const footprint = await fetchPublicLanguages();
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
