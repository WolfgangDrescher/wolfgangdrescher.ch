<script setup>
const props = defineProps({
    error: { type: Object, required: true },
});

const run = ref(0);
const statusCode = computed(() => Number(props.error.statusCode) || 500);
const isNotFound = computed(() => statusCode.value === 404);
const title = computed(() => isNotFound.value ? 'Seite nicht gefunden' : 'Fehler');

useHead({ title: () => `${title.value} · Wolfgang Drescher` });
</script>

<template>
    <UApp>
        <NuxtLayout>
            <UContainer class="flex flex-col gap-7">
                <h1 class="font-mono text-xs text-zinc-600">
                    <span class="text-primary-700">{{ statusCode }}.</span> {{ title }}
                </h1>
                <ErrorScore :key="run" :status-code />
                <p v-if="isNotFound" class="max-w-[620px] text-xl/[1.4]">
                    Ich habe sehr gründlich gesucht. Die Seite gibt es nicht, und die Partitur jetzt leider auch nicht mehr.
                </p>
                <p v-else class="max-w-[620px] text-xl/[1.4]">
                    Hier ist etwas schiefgegangen, und die Partitur hat es gleich mit erwischt. Bitte versuchen Sie es später noch einmal.
                </p>
                <div class="flex flex-wrap gap-3 font-mono text-xs">
                    <UButton to="/" size="xl" class="group rounded-full bg-primary-700 px-6 py-3 text-xs font-normal hover:bg-primary-800">
                        <PixelSquare />Zur Startseite
                    </UButton>
                    <button type="button" class="cursor-pointer rounded-full border border-zinc-300 px-6 py-3 hover:border-zinc-900" @click="run += 1">
                        {{ isNotFound ? 'Nochmal suchen' : 'Nochmal ansehen' }}
                    </button>
                </div>
            </UContainer>
        </NuxtLayout>
    </UApp>
</template>
