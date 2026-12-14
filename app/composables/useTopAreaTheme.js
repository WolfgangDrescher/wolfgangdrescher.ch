// Only the top area of the home page follows the color mode, see nuxt.config.ts.
export function useTopAreaTheme() {
    const colorMode = useColorMode();
    const isDark = computed(() => colorMode.value === 'dark');

    function toggle() {
        colorMode.preference = isDark.value ? 'light' : 'dark';
    }

    return { isDark, toggle };
}
