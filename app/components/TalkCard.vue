<script setup>
defineProps({
    talk: { type: Object, required: true },
});

const { onCardClick } = useCardLink();
</script>

<template>
    <article class="group flex cursor-pointer flex-col gap-4" @click="onCardClick">
        <SlideStage aria-hidden="true" class="border border-zinc-200 group-has-[a:focus-visible]:outline-2 group-has-[a:focus-visible]:outline-primary-700">
            <SlideFray />
            <SlideLayoutTitle :talk />
        </SlideStage>
        <div class="flex flex-col gap-1.5">
            <span class="flex flex-wrap gap-x-3 font-mono text-xs text-zinc-600">
                <span>{{ formatTalkDate(talk.date) }}</span>
                <span class="text-primary-700">{{ talk.occasion }}</span>
                <span v-if="talk.draft" class="text-amber-700">Entwurf</span>
            </span>
            <h3 class="font-sans text-xl/[1.15] font-bold tracking-[-0.01em]">
                <NuxtLink ref="titleLink" :to="talk.path" class="outline-none group-hover:text-primary-700">
                    {{ talk.title }}
                </NuxtLink>
            </h3>
            <p v-if="talk.description" class="text-zinc-600">
                {{ talk.description }}
            </p>
        </div>
    </article>
</template>
