const years = entry => entry.period.match(/\d{4}/g).map(Number);
const startYear = entry => years(entry)[0];
const endYear = entry => isOngoing(entry) ? Infinity : years(entry).at(-1);

export function isOngoing(entry) {
    return entry.period.startsWith('seit');
}

export function vitaEntriesForHome(vita) {
    const icons = Object.fromEntries(vita.categories.map(({ title, icon }) => [title, icon]));
    return vita.entries
        .filter(entry => entry.isOnHome)
        .sort((a, b) => startYear(b) - startYear(a) || endYear(b) - endYear(a))
        .map(entry => ({ ...entry, icon: icons[entry.category] }));
}
