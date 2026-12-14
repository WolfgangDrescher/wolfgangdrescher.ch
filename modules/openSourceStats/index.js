import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { defineNuxtModule, useLogger } from 'nuxt/kit';
import { commitsPerQuarter, fetchRepoStats } from './fetchStats.js';

const CONTENT_DIR = 'content/open-source';
const CACHE_FILE = 'node_modules/.cache/open-source-stats.json';
const DEV_CACHE_MAX_AGE = 24 * 60 * 60 * 1000;
const REPO_URL = /^url:\s*(https:\/\/github\.com\/([\w.-]+\/[\w.-]+?))\/?\s*$/m;

const logger = useLogger('open-source-stats');

// Nuxt Content caches parsed files across builds, so numbers added in its hooks would go stale.
async function readRepos(rootDir) {
    const dir = join(rootDir, CONTENT_DIR);
    const files = (await readdir(dir)).filter(file => file.endsWith('.md'));
    const sources = await Promise.all(files.map(file => readFile(join(dir, file), 'utf8')));
    return sources.map(source => source.match(REPO_URL)).filter(Boolean).map(([, url, repo]) => ({ url, repo }));
}

async function readFreshCache(file) {
    try {
        const cache = JSON.parse(await readFile(file, 'utf8'));
        return Date.now() - cache.fetchedAt < DEV_CACHE_MAX_AGE ? cache.stats : null;
    } catch {
        return null;
    }
}

async function fetchStats(repos) {
    const stats = {};
    await Promise.all(repos.map(async ({ url, repo }) => {
        try {
            stats[url] = await fetchRepoStats(repo);
        } catch (error) {
            // GitHub must never break the build.
            logger.warn(`No numbers for ${repo}: ${error.message}`);
        }
    }));
    return withActivity(stats);
}

// A shared first year makes the strips of all cards comparable.
function withActivity(stats) {
    const allDates = Object.values(stats).flatMap(repoStats => repoStats.commitDates);
    const firstYear = Math.min(...allDates.map(date => new Date(date).getUTCFullYear()));
    return Object.fromEntries(Object.entries(stats).map(([url, { commitDates, ...repoStats }]) => {
        return [url, { ...repoStats, activity: commitsPerQuarter(commitDates, firstYear) }];
    }));
}

export default defineNuxtModule({
    meta: { name: 'open-source-stats' },
    async setup(options, nuxt) {
        // `nuxt prepare` runs on every install and renders nothing.
        if (nuxt.options._prepare) {
            return;
        }
        const cacheFile = join(nuxt.options.rootDir, CACHE_FILE);
        // A build always fetches, the dev server at most once a day.
        let stats = nuxt.options.dev ? await readFreshCache(cacheFile) : null;
        if (!stats) {
            try {
                stats = await fetchStats(await readRepos(nuxt.options.rootDir));
                await mkdir(dirname(cacheFile), { recursive: true });
                await writeFile(cacheFile, JSON.stringify({ fetchedAt: Date.now(), stats }));
            } catch (error) {
                logger.warn(`Open source numbers are left out: ${error.message}`);
                stats = {};
            }
        }
        // Bundled with the app, so the browser never asks GitHub.
        nuxt.options.appConfig.openSourceStats = stats;
    },
});
