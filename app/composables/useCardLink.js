// Makes a whole card clickable through its title link while its text stays selectable.
export function useCardLink() {
    const titleLink = useTemplateRef('titleLink');

    function onCardClick(event) {
        const isSelectingText = !window.getSelection().isCollapsed;
        if (isSelectingText || event.target.closest('a')) return;
        titleLink.value.$el.click();
    }

    return { onCardClick };
}
