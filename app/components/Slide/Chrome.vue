<script setup>
defineProps({
    label: { type: String, default: '' },
    number: { type: Number, required: true },
    total: { type: Number, required: true },
});

const padded = value => String(value).padStart(2, '0');
</script>

<template>
    <div class="absolute inset-x-24 bottom-10 flex justify-between font-mono text-xs/none text-(--slide-faint)">
        <span><template v-if="label"><span aria-hidden="true" class="font-medium text-(--slide-accent)">*&gt;</span> {{ label }}</template></span>
        <span>{{ padded(number) }} / {{ padded(total) }}</span>
    </div>
</template>
