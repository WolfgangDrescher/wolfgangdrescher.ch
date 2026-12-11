<script setup>
const { data: projects } = await useAsyncData('projects', () => {
    return queryCollection('projects').order('stem', 'ASC').all();
});

const featuredProjects = computed(() => projects.value.filter(project => project.isFeatured));
const otherProjects = computed(() => projects.value.filter(project => !project.isFeatured));
</script>

<template>
    <UContainer id="projekte" as="section" class="flex flex-col gap-6">
        <SectionHeading class="mb-2">
            Projekte
        </SectionHeading>
        <ProjectCard v-for="project in featuredProjects" :key="project.url" :project />
        <div class="card-grid">
            <ProjectCard v-for="project in otherProjects" :key="project.url" :project />
        </div>
    </UContainer>
</template>
