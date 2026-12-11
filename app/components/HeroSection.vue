<template>
    <UContainer as="section" class="flex flex-col gap-7">
        <h1 class="font-sans text-[clamp(2rem,9.5vw,5.2rem)]/none font-extrabold tracking-[-0.0115em] whitespace-nowrap">
            Wolfgang Drescher
        </h1>
        <p class="max-w-[620px] text-xl/[1.4]">
            Professor für Musiktheorie an der
            <NuxtLink to="https://mh-freiburg.de/" target="_blank" class="text-link">Hochschule für Musik Freiburg</NuxtLink>.
            Davor Webentwickler bei jkweb (heute
            <NuxtLink to="https://novu.ch/" target="_blank" class="text-link">novu</NuxtLink>).
            Inzwischen verbinde ich beides und entwickle digitale Werkzeuge, mit denen sich Noten durchsuchen, analysieren und erforschen lassen.
        </p>
        <div>
            <UButton
                to="https://github.com/WolfgangDrescher"
                target="_blank"
                icon="i-simple-icons-github"
                size="xl"
                class="rounded-full bg-primary-700 px-6 py-3 font-mono text-xs font-normal hover:bg-primary-800"
            >
                github.com/WolfgangDrescher
            </UButton>
        </div>
    </UContainer>
</template>
