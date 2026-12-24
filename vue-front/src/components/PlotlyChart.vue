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

<script>
// The chart library is big, so it only loads when the first chart opens
const loadPlotly = () =>
  import("plotly.js-basic-dist-min").then((module) => module.default);

export default {
  name: "PlotlyChart",
  props: {
    chartData: {
      type: Object,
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
      type: Object,
      default: () => ({
        paper_bgcolor: "transparent",
        font: { color: "#e0e0e0" },
      }),
    },
    config: {
      type: Object,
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
    const { container } = this.$refs;
    (await loadPlotly()).purge(container);
  },
  methods: {
    async draw() {
      const Plotly = await loadPlotly();
      // The chart may have closed while the library was loading
      if (!this.$refs.container) return;
      Plotly.react(
        this.$refs.container,
        this.chartData,
        this.layout,
        this.config,
      );
    },
  },
};
</script>
