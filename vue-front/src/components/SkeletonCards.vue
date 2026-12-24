<script setup lang="ts">
defineProps<{ amount: number; height: string; label: string }>();
</script>

<template>
  <div
    role="status"
    :aria-label="label"
    class="grid gap-4"
    :class="{ 'sm:grid-cols-2': amount > 1 }"
  >
    <div
      v-for="index in amount"
      :key="index"
      class="card motion-safe:animate-pulse"
      :class="height"
    />
  </div>
</template>
