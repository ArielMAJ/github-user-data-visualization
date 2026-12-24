<template>
  <component :is="loadingComponent" />
</template>

<script lang="ts">
import { type Component, defineComponent, type PropType } from "vue";

import LoadingDots from "./LoadingDots.vue";
import LoadingHeart from "./LoadingHeart.vue";

export default defineComponent({
  name: "LoadingComponent",
  props: {
    loadingComponentChoice: {
      type: String as PropType<"Dots" | "Heart" | "Any">,
      default: "Any",
    },
  },
  computed: {
    loadingComponent(): Component {
      switch (this.loadingComponentChoice) {
        case "Dots":
          return LoadingDots;
        case "Heart":
          return LoadingHeart;
        default:
          return this.randomComponentChoice;
      }
    },
    randomComponentChoice(): Component {
      return Math.random() < 0.5 ? LoadingDots : LoadingHeart;
    },
  },
});
</script>

<style scoped></style>
