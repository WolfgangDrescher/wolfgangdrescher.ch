<script setup>
const MAX_TALKS_ON_HOME = 3;

const { data: talks } = await useTalks();
const latestTalks = computed(() => talks.value.slice(0, MAX_TALKS_ON_HOME));
</script>

<template>
    <UContainer v-if="talks.length" id="talks" as="section" class="flex flex-col gap-6">
        <SectionHeading class="mb-2">
            Vorträge
        </SectionHeading>
        <div class="talk-grid">
            <TalkCard v-for="talk in latestTalks" :key="talk.path" :talk />
        </div>
        <div>
            <NuxtLink to="/talks" class="text-link font-mono text-xs">Alle Vorträge</NuxtLink>
        </div>
    </UContainer>
</template>
