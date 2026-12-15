<script setup>
// Without height in the grid the portrait centres on the paragraph alone
// and overhangs into the gaps around it.
const PORTRAIT_WITHOUT_ROW_HEIGHT = 'md:-my-22';
</script>

<template>
    <UContainer as="section" class="flex flex-col gap-7 md:grid md:grid-cols-[1fr_auto] md:gap-x-12">
        <NuxtImg
            src="/portrait.jpg"
            alt="Portrait von Wolfgang Drescher"
            width="220"
            height="220"
            densities="x1 x2"
            format="webp"
            class="size-28 self-center rounded-full portrait-ring [--portrait-ring-width:5px] md:col-start-2 md:row-start-2 md:size-44 md:[--portrait-ring-width:9px]"
            :class="PORTRAIT_WITHOUT_ROW_HEIGHT"
        />
        <h1 class="text-center font-sans text-[clamp(2rem,9.5vw,5.2rem)]/none font-extrabold tracking-[-0.0115em] whitespace-nowrap md:col-span-2 md:row-start-1 md:text-left">
            Wolfgang Drescher
        </h1>
        <div class="flex flex-col gap-7 md:contents">
            <p class="max-w-[620px] text-xl/[1.4] md:col-start-1 md:row-start-2">
                Professor für Musiktheorie an der
                <NuxtLink to="https://mh-freiburg.de/" target="_blank" class="text-link">Hochschule für Musik Freiburg</NuxtLink>.
                Davor Webentwickler bei jkweb (heute
                <NuxtLink to="https://novu.ch/" target="_blank" class="text-link">novu</NuxtLink>).
                Inzwischen verbinde ich beides und entwickle digitale Werkzeuge, mit denen sich Noten durchsuchen, analysieren und erforschen lassen.
            </p>
            <div class="md:col-start-1 md:row-start-3">
                <UButton
                    to="https://github.com/WolfgangDrescher"
                    target="_blank"
                    icon="i-simple-icons-github"
                    size="xl"
                    class="rounded-full bg-primary-700 px-6 py-3 font-mono text-xs font-normal text-white hover:bg-primary-800"
                >
                    github.com/WolfgangDrescher
                </UButton>
            </div>
        </div>
    </UContainer>
</template>
