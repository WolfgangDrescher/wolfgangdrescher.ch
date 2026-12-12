<script setup>
const ONGOING = { indicator: 'bg-primary-700 text-white' };
const PAST = { indicator: 'bg-white text-zinc-600 inset-ring inset-ring-zinc-300' };
const DATE_ABOVE = {
    wrapper: 'pb-6',
    description: 'text-zinc-800',
};
const DATE_BESIDE = {
    item: 'break-inside-avoid pl-[6.5rem]',
    wrapper: 'pt-[.2rem] pb-3',
    date: 'absolute top-[.3rem] left-0 w-[5.5rem] text-right',
    description: 'text-black',
};

const props = defineProps({
    entries: { type: Array, required: true },
    isDateBeside: { type: Boolean, default: false },
});

const placement = computed(() => props.isDateBeside ? DATE_BESIDE : DATE_ABOVE);

const items = computed(() => props.entries.map(entry => ({
    date: entry.period,
    description: entry.description,
    icon: entry.icon,
    ui: {
        ...(isOngoing(entry) ? ONGOING : PAST),
        date: isOngoing(entry) && props.isDateBeside ? 'text-primary-700' : '',
    },
})));
</script>

<template>
    <UTimeline
        :items="items"
        size="sm"
        :ui="{
            item: placement.item,
            indicator: 'rounded-none',
            separator: 'w-[3px] rounded-none bg-zinc-300',
            wrapper: placement.wrapper,
            date: ['font-mono text-xs/5 font-medium text-zinc-600', placement.date],
            description: ['text-base/[1.45]', placement.description],
        }"
    />
</template>
