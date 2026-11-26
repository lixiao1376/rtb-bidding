<script setup lang="ts">
defineProps<{ label: string; tone?: string }>()
</script>

<template><span class="status-pill" :class="tone || 'gray'"><i></i>{{ label }}</span></template>
