<script setup>
const props = defineProps({
    project: { type: Object, required: true },
});

const { onCardClick } = useCardLink();

// Lets a domain wrap after its dots only.
const labelParts = computed(() => props.project.label.split(/(?<=\.)/));
</script>

<template>
    <article
        class="group flex cursor-pointer overflow-hidden rounded-[28px] bg-zinc-100 has-[h3_a:focus-visible]:outline-2 has-[h3_a:focus-visible]:outline-primary-700"
        :class="project.isFeatured ? 'flex-wrap items-center gap-8 py-8 pl-8 sm:py-12 sm:pl-12' : 'flex-col p-8'"
        :style="{ '--project-color': project.color }"
        @click="onCardClick"
    >
        <div class="flex flex-col" :class="project.isFeatured ? 'flex-[1_1_320px] gap-3.5 pr-6' : 'gap-3'">
            <span class="flex items-center font-mono text-xs text-[color-mix(in_oklab,var(--project-color),black_35%)]">
                <PixelSquare class="shrink-0 text-(--project-color)" />
                <span class="min-w-0"><template v-for="part in labelParts" :key="part">{{ part }}<wbr></template></span>
                <span v-if="project.year" class="ml-auto pl-4 text-zinc-500">{{ project.year }}</span>
            </span>
            <h3 class="font-sans font-bold" :class="project.isFeatured ? 'text-3xl/[1.1] tracking-[-0.02em]' : 'text-2xl/[1.15] tracking-[-0.01em]'">
                <NuxtLink ref="titleLink" :to="project.url" target="_blank" class="outline-none">
                    {{ project.title }}
                </NuxtLink>
            </h3>
            <ContentRenderer :value="project" class="*:my-0" :class="project.isFeatured ? 'text-lg/normal' : 'text-base/normal'" />
            <ul v-if="project.stack" class="flex flex-wrap gap-1.5">
                <li v-for="technology in project.stack" :key="technology">
                    <UBadge color="neutral" variant="outline" class="rounded-full font-mono font-normal">
                        {{ technology }}
                    </UBadge>
                </li>
            </ul>
        </div>
        <div v-if="project.isFeatured" class="-mr-12 min-w-0 flex-[1_1_380px] perspective-[1400px]">
            <BrowserFrame class="origin-left transform-[rotateY(-22deg)_rotateX(10deg)_rotateZ(2deg)]" />
        </div>
    </article>
</template>
