<script setup lang="ts">
import { text } from "../i18n";
import type { View } from "../router";

/** The shape of what each tab is going to show */
defineProps<{ view: View }>();

const columns = [35, 55, 45, 80, 60, 95, 70, 50];
const bars = [95, 75, 60, 40, 25];
</script>

<template>
  <div role="status" :aria-label="text('app.loadingRepositories')">
    <div v-if="view === 'repositories'" class="flex flex-col gap-4">
      <div class="card skeleton flex h-11.5 items-center px-4 py-0">
        <div class="bone h-4 w-56 max-w-full" />
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <div
          v-for="index in 6"
          :key="index"
          class="card skeleton flex h-37.5 flex-col gap-3"
          :style="{ '--order': index }"
        >
          <div class="bone h-5 w-2/5" />
          <div class="bone h-3.5 w-full" />
          <div class="bone h-3.5 w-3/4" />
          <div class="mt-auto flex items-center gap-4">
            <div class="bone h-5 w-20 rounded-full" />
            <div class="bone h-3.5 w-10" />
            <div class="bone ml-auto h-3.5 w-24" />
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="view === 'metrics'" class="flex flex-col gap-4">
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <div
          v-for="index in 5"
          :key="index"
          class="card skeleton flex h-23.5 flex-col justify-evenly last:col-span-2 sm:last:col-span-1"
          :style="{ '--order': index }"
        >
          <div class="bone h-3.5 w-3/5" />
          <div class="bone h-5 w-2/5" />
        </div>
      </div>
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div
          v-for="index in 4"
          :key="index"
          class="card skeleton flex h-74 flex-col gap-5"
          :style="{ '--order': index }"
        >
          <div class="bone h-5 w-2/5 shrink-0" />
          <div v-if="index === 4" class="flex flex-1 items-end gap-2">
            <div
              v-for="(height, column) in columns"
              :key="column"
              class="bone flex-1 rounded-b-none"
              :style="{ height: `${height}%` }"
            />
          </div>
          <div v-else class="flex flex-1 flex-col justify-between">
            <div v-for="width in bars" :key="width" class="flex flex-col gap-2">
              <div class="bone h-3.5 w-24" />
              <div
                class="bone h-2 rounded-full"
                :style="{ width: `${width}%` }"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      <div
        v-for="index in 12"
        :key="index"
        class="card skeleton flex h-54 flex-col items-center gap-3"
        :style="{ '--order': index }"
      >
        <div class="grid size-28 place-items-center">
          <div class="bone-ring size-25.5 rounded-full" />
        </div>
        <div class="bone h-4 w-3/5" />
        <div class="bone h-3.5 w-2/5" />
      </div>
    </div>
  </div>
</template>
