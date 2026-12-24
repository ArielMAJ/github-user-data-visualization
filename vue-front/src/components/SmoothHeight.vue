<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";

/** Goes smoothly to the new height of what is inside, so that what is below it doesn't jump */
const outside = useTemplateRef<HTMLElement>("outside");
const inside = useTemplateRef<HTMLElement>("inside");
let observer: ResizeObserver | undefined;

onMounted(() => {
  observer = new ResizeObserver(() => {
    if (outside.value && inside.value)
      outside.value.style.height = `${inside.value.offsetHeight}px`;
  });
  if (inside.value) observer.observe(inside.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div ref="outside" class="smooth-height">
    <div ref="inside" class="relative flow-root"><slot /></div>
  </div>
</template>
