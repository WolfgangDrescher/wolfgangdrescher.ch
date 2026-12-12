<script setup>
const { data: talks } = await useTalks();

usePageMeta({ title: 'Vorträge' });
</script>

<template>
    <UContainer class="flex flex-col gap-10">
        <SectionHeading as="h1">
            Vorträge
        </SectionHeading>
        <div v-if="talks.length" class="talk-grid">
            <TalkCard v-for="talk in talks" :key="talk.path" :talk />
        </div>
        <p v-else>
            Noch keine Vorträge.
        </p>
    </UContainer>
</template>
