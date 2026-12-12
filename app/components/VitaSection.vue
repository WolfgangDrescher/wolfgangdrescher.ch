<script setup>
const { data: vita } = await useAsyncData('vita', () => queryCollection('vita').first());
const entries = computed(() => vitaEntriesForHome(vita.value));
</script>

<template>
    <FrayedSection id="vita">
        <UContainer class="flex flex-col gap-10">
            <SectionHeading>Vita</SectionHeading>
            <VitaTimeline :entries="entries" class="max-w-3xl" />
            <div class="-mt-6">
                <NuxtLink to="/vita" class="text-link font-mono text-xs">Vollständige Vita</NuxtLink>
            </div>
        </UContainer>
    </FrayedSection>
</template>
