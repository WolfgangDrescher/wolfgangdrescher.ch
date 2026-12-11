<template>
    <div class="flex min-h-screen flex-col gap-24 overflow-x-clip bg-white pt-8 pb-14 font-serif text-base/[1.55] text-zinc-900">
        <AppHeader />
        <main>
            <slot />
        </main>
        <AppFooter />
    </div>
</template>
