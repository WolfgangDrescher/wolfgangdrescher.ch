<script setup>
usePageMeta({ hasPortrait: true });
</script>

<template>
    <div class="flex flex-col gap-24">
        <TopArea class="flex flex-col gap-24">
            <IntroAnimation class="-my-8" />
            <HeroSection />
        </TopArea>
        <ProjectsSection />
        <OpenSourceSection />
        <VitaSection />
    </div>
</template>
