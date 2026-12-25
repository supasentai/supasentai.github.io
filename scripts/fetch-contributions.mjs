import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../public/data/contributions.json');
const USERNAME = process.env.GITHUB_USERNAME || 'supasentai';
const TOKEN = process.env.GITHUB_TOKEN || process.env.STATS_TOKEN || '';
const LOCAL_INPUT = process.env.LOCAL_GRAPHQL_FILE || '';

const QUERY = `
query($login: String!) {
  user(login: $login) {
    name
    login
    contributionsCollection {
      totalCommitContributions
      totalIssueContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      restrictedContributionsCount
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
    repositories(first: 40, ownerAffiliations: OWNER, isFork: false, orderBy: {field: PUSHED_AT, direction: DESC}) {
      totalCount
    }
  }
}
`;

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

async function fetchPayload() {
  if (LOCAL_INPUT && fs.existsSync(LOCAL_INPUT)) {
    return JSON.parse(fs.readFileSync(LOCAL_INPUT, 'utf8'));
  }

  if (!TOKEN) {
    throw new Error('GITHUB_TOKEN is required to query GitHub GraphQL API.');
  }

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'supasentai-portfolio-sync',
    },
    body: JSON.stringify({ query: QUERY, variables: { login: USERNAME } }),
  });

  if (!res.ok) {
    throw new Error(`GitHub GraphQL error: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  if (json.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
  }
  return json;
}

function computeStreaks(days) {
  let longest = 0;
  let longestStart = '';
  let longestEnd = '';
  let run = 0;
  let runStart = '';

  for (const d of days) {
    if (d.count > 0) {
      if (run === 0) runStart = d.date;
      run += 1;
      if (run >= longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = d.date;
      }
    } else {
      run = 0;
    }
  }

  // Current streak (count backwards from latest active day or today)
  let current = 0;
  let currentStart = '';
  let currentEnd = '';
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0) {
    idx -= 1;
  }
  if (idx >= 0 && days[idx].count > 0) {
    currentEnd = days[idx].date;
    while (idx >= 0 && days[idx].count > 0) {
      currentStart = days[idx].date;
      current += 1;
      idx -= 1;
    }
  }

  return {
    current,
    currentStart,
    currentEnd,
    longest,
    longestStart,
    longestEnd,
  };
}

async function main() {
  const payload = await fetchPayload();
  const user = payload.data.user;
  const cc = user.contributionsCollection;
  const weeks = cc.contributionCalendar.weeks.map((week, wIdx) => ({
    weekIndex: wIdx,
    days: week.contributionDays.map((day, dIdx) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVEL_MAP[day.contributionLevel] ?? 0,
      dayOfWeek: dIdx,
    })),
  }));

  const flatDays = weeks.flatMap((w) => w.days);
  const streaks = computeStreaks(flatDays);
  const peakDay = flatDays.reduce(
    (best, d) => (d.count > best.count ? d : best),
    { date: '', count: 0, level: 0, dayOfWeek: 0 }
  );

  const output = {
    generatedAt: new Date().toISOString(),
    username: user.login,
    name: user.name || 'Liam Nguyen',
    summary: {
      totalContributions: cc.contributionCalendar.totalContributions,
      publicCommits: cc.totalCommitContributions,
      privateContributions: cc.restrictedContributionsCount,
      pullRequests: cc.totalPullRequestContributions,
      issues: cc.totalIssueContributions,
      reviews: cc.totalPullRequestReviewContributions,
      repositories: user.repositories.totalCount,
      activeDays: flatDays.filter((d) => d.count > 0).length,
      peakDay: { date: peakDay.date, count: peakDay.count },
      streak: streaks,
    },
    weeks,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(output, null, 2) + '\n', 'utf8');
  console.log(
    `Wrote ${OUT_PATH} (${output.summary.totalContributions} contributions, ${streaks.current}-day active streak, peak ${peakDay.count} on ${peakDay.date})`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
