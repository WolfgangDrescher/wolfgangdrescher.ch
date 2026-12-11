<script setup>
const ONGOING = { indicator: 'bg-primary-700 text-white' };
const PAST = { indicator: 'bg-white text-zinc-600 inset-ring inset-ring-zinc-300' };

const { data: vita } = await useAsyncData('vita', () => queryCollection('vita').first());
const items = computed(() => vitaEntriesForHome(vita.value).map(entry => ({
    date: entry.period,
    description: entry.description,
    icon: entry.icon,
    ui: isOngoing(entry) ? ONGOING : PAST,
})));
</script>

<template>
    <FrayedSection id="vita">
        <UContainer class="flex flex-col gap-10">
            <SectionHeading>Vita</SectionHeading>
            <UTimeline
                :items="items"
                size="sm"
                class="max-w-3xl"
                :ui="{
                    indicator: 'rounded-none',
                    separator: 'w-[3px] rounded-none bg-zinc-300',
                    wrapper: 'pb-6',
                    date: 'font-mono text-xs/5 font-medium text-zinc-600',
                    description: 'text-base/[1.45] text-zinc-800',
                }"
            />
        </UContainer>
    </FrayedSection>
</template>
