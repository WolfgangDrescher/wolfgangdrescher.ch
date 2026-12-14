const API = 'https://api.github.com';
const GITHUB_USER = 'WolfgangDrescher';
const REQUEST_TIMEOUT = 10_000;
const COMMITS_PER_PAGE = 100;
// Without a token GitHub allows 60 requests an hour.
const MAX_COMMIT_PAGES = 10;
const QUARTERS_PER_YEAR = 4;

async function request(path) {
    const response = await fetch(`${API}${path}`, {
        headers: {
            'Accept': 'application/vnd.github+json',
            ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    });
    if (!response.ok) {
        throw new Error(`${path} answered with status ${response.status}.`);
    }
    return response.json();
}

const quarterIndex = date => date.getUTCFullYear() * QUARTERS_PER_YEAR + Math.floor(date.getUTCMonth() / 3);

export function commitsPerQuarter(dates, firstYear) {
    const years = new Date().getUTCFullYear() - firstYear + 1;
    const quarters = Array.from({ length: years * QUARTERS_PER_YEAR }, () => 0);
    for (const date of dates) {
        quarters[quarterIndex(new Date(date)) - firstYear * QUARTERS_PER_YEAR] += 1;
    }
    return { firstYear, quarters };
}

// Merged pull requests would miss direct pushes and patches applied by maintainers.
async function fetchCommits(repo) {
    const dates = [];
    for (let page = 1; page <= MAX_COMMIT_PAGES; page++) {
        const commits = await request(`/repos/${repo}/commits?author=${GITHUB_USER}&per_page=${COMMITS_PER_PAGE}&page=${page}`);
        dates.push(...commits.map(({ commit }) => commit.author.date));
        if (commits.length < COMMITS_PER_PAGE) {
            break;
        }
    }
    return {
        commits: dates.length,
        commitsUrl: `https://github.com/${repo}/commits?author=${GITHUB_USER}`,
        commitDates: dates,
    };
}

async function fetchMergedPullRequests(repo) {
    const query = encodeURIComponent(`repo:${repo} type:pr is:merged author:${GITHUB_USER}`);
    const { total_count: pullRequests } = await request(`/search/issues?q=${query}&per_page=1`);
    return { pullRequests };
}

async function fetchStars(repo) {
    const { stargazers_count: stars } = await request(`/repos/${repo}`);
    return { stars };
}

// Matches v1.6.5, version-6.4.1 and xcsoar-7.41, but no pre-releases.
const versionOf = tag => tag.match(/^\D*(\d+(?:\.\d+)+)$/)?.[1];
const byNewestVersion = (a, b) => b.localeCompare(a, 'en', { numeric: true });

// Not every tag is published as a release, and the API does not sort tags by version.
async function fetchVersion(repo) {
    const tags = await request(`/repos/${repo}/tags?per_page=100`);
    const [latest] = tags.map(tag => versionOf(tag.name)).filter(Boolean).sort(byNewestVersion);
    return { version: latest ? `v${latest}` : null };
}

// All or nothing, so a card never shows half of its numbers.
export async function fetchRepoStats(repo) {
    const parts = await Promise.all([
        fetchCommits(repo),
        fetchMergedPullRequests(repo),
        fetchStars(repo),
        fetchVersion(repo),
    ]);
    return Object.assign({}, ...parts);
}
