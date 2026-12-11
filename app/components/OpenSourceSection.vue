<script setup>
const { data: openSourceProjects } = await useAsyncData('open-source', () => {
    return queryCollection('openSource').order('stem', 'ASC').all();
});
</script>

<template>
    <UContainer id="open-source" as="section" class="flex flex-col gap-6">
        <SectionHeading class="mb-2">
            Open Source
        </SectionHeading>
        <div class="grid gap-6 md:grid-cols-2">
            <OpenSourceCard v-for="project in openSourceProjects" :key="project.url" :project />
        </div>
    </UContainer>
</template>
