const DEFAULT_STATS = {
    author: ['version', 'commits', 'stars'],
    contributor: ['commits'],
};
// Fewer stars say more about the niche than about the project.
const MIN_STARS_BY_DEFAULT = 25;
const QUARTERS_PER_YEAR = 4;
const FAINTEST_OPACITY = 0.25;

const counted = (count, singular, plural) => `${count.toLocaleString('de-CH')} ${count === 1 ? singular : plural}`;

const FORMATTERS = {
    commits: stats => stats.commits > 0 && { text: counted(stats.commits, 'Commit', 'Commits'), url: stats.commitsUrl },
    pullRequests: stats => stats.pullRequests > 0 && { text: counted(stats.pullRequests, 'gemergter PR', 'gemergte PRs') },
    stars: stats => stats.stars > 0 && { text: counted(stats.stars, 'Stern', 'Sterne') },
    version: stats => stats.version && { text: stats.version },
};

// `stats` in the frontmatter overrides the defaults, an empty list hides the numbers.
export function openSourceStatLabels(project, stats) {
    const isFewStars = key => key === 'stars' && stats.stars < MIN_STARS_BY_DEFAULT;
    const keys = project.stats ?? DEFAULT_STATS[project.role].filter(key => !isFewStars(key));
    return keys.map(key => FORMATTERS[key](stats)).filter(Boolean);
}

// The square root keeps quiet quarters visible next to a busy one.
export function openSourceActivity({ firstYear, quarters }) {
    const busiest = Math.max(...quarters, 1);
    return {
        firstYear,
        lastYear: firstYear + quarters.length / QUARTERS_PER_YEAR - 1,
        squares: quarters.map((commits, index) => ({
            title: `${firstYear + Math.floor(index / QUARTERS_PER_YEAR)} Q${index % QUARTERS_PER_YEAR + 1}: ${counted(commits, 'Commit', 'Commits')}`,
            opacity: commits && FAINTEST_OPACITY + (1 - FAINTEST_OPACITY) * Math.sqrt(commits / busiest),
        })),
    };
}
