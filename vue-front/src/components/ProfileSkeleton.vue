<script setup lang="ts">
import { text } from "../i18n";
</script>

<template>
  <!-- The same shape as ProfileCard, so that nothing moves when it comes -->
  <div
    role="status"
    :aria-label="text('app.loadingProfile')"
    class="card skeleton flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7 sm:p-7"
  >
    <div class="bone size-24 shrink-0 rounded-2xl sm:size-32" />
    <div class="flex min-w-0 flex-1 flex-col gap-3">
      <div class="flex h-14 flex-col justify-evenly">
        <div class="bone h-6 w-48 max-w-full" />
        <div class="bone h-4 w-28" />
      </div>
      <!-- Most descriptions need two lines on a phone -->
      <div class="flex h-12 flex-col justify-evenly sm:h-6">
        <div class="bone h-4 w-full max-w-sm" />
        <div class="bone h-4 w-3/5 sm:hidden" />
      </div>
      <div class="flex h-5 items-center gap-5">
        <div class="bone h-3.5 w-24" />
        <div class="bone h-3.5 w-32" />
      </div>
    </div>
    <div
      class="border-line grid grid-cols-3 gap-4 border-t pt-5 sm:w-28 sm:grid-cols-1 sm:gap-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-7"
    >
      <div
        v-for="index in 3"
        :key="index"
        class="flex h-12 flex-col justify-evenly"
      >
        <div class="bone h-3.5 w-16" />
        <div class="bone h-5 w-12" />
      </div>
    </div>
  </div>
</template>
