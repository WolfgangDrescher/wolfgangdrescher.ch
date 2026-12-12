const years = entry => entry.period.match(/\d{4}/g).map(Number);
const startYear = entry => years(entry)[0];
const endYear = entry => isOngoing(entry) ? Infinity : years(entry).at(-1);
const byNewestFirst = (a, b) => startYear(b) - startYear(a) || endYear(b) - endYear(a);

export function isOngoing(entry) {
    return entry.period.startsWith('seit');
}

export function vitaEntriesForHome(vita) {
    return vita.entries
        .filter(entry => entry.isOnHome)
        .sort(byNewestFirst);
}

function entriesByCategory(vita, entries) {
    return vita.categories.map(title => ({
        title,
        entries: entries.filter(entry => entry.category === title).sort(byNewestFirst),
    }));
}

export function vitaCategories(vita) {
    return entriesByCategory(vita, vita.entries);
}

export function vitaCategoriesForPrint(vita) {
    return entriesByCategory(vita, vita.entries.filter(entry => !entry.isOmittedFromPrint));
}
