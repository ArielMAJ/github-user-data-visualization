<template>
  <div
    :id="divId"
    ref="container"
    :style="{
      height: height,
      width: width,
    }"
  ></div>
</template>

<script lang="ts">
import type { Config, Data, Layout } from "plotly.js";
import { defineComponent, type PropType } from "vue";

// The chart library is big, so it only loads when the first chart opens
const loadPlotly = () =>
  import("plotly.js-basic-dist-min").then((module) => module.default);

export default defineComponent({
  name: "PlotlyChart",
  props: {
    chartData: {
      type: Array as PropType<Data[]>,
      required: true,
    },
    divId: {
      type: String,
      required: true,
    },
    height: {
      type: String,
      default: "350px",
    },
    width: {
      type: String,
      default: "100%",
    },
    layout: {
      type: Object as PropType<Partial<Layout>>,
      default: () => ({
        paper_bgcolor: "transparent",
        font: { color: "#e0e0e0" },
      }),
    },
    config: {
      type: Object as PropType<Partial<Config>>,
      default: () => ({ responsive: true }),
    },
  },
  watch: {
    chartData: {
      handler: "draw",
      deep: true,
    },
  },
  mounted() {
    this.draw();
  },
  async beforeUnmount() {
    const container = this.$refs.container as HTMLDivElement;
    (await loadPlotly()).purge(container);
  },
  methods: {
    async draw(): Promise<void> {
      const Plotly = await loadPlotly();
      // The chart may have closed while the library was loading
      const container = this.$refs.container as HTMLDivElement | undefined;
      if (!container) return;
      await Plotly.react(container, this.chartData, this.layout, this.config);
    },
  },
});
</script>
