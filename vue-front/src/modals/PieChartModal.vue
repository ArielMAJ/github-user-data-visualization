<template>
  <v-row no-gutters class="justify-center">
    <v-col
      v-for="item in plotItems"
      :key="item.information"
      class="plotly-chart center-content"
    >
      <h2 v-if="item.chartData !== null" class="margin-up">
        {{ item.chartData[0].labels[0] }}
      </h2>
      <Loading v-if="item.chartData === null" />
      <PlotlyChart
        v-else
        :chart-data="item.chartData"
        :div-id="item.information"
      />
    </v-col>
  </v-row>
</template>
<script lang="ts">
import { defineComponent } from "vue";

import Loading from "../components/Loading.vue";
import PlotlyChart from "../components/PlotlyChart.vue";
import type { PieChart } from "../types";

interface PlotItem {
  information: string;
  chartData: PieChart | null;
}

export default defineComponent({
  name: "PieChartModal",
  components: {
    PlotlyChart,
    Loading,
  },
  props: {
    username: {
      type: String,
      required: true,
    },
    reloadWatcher: {
      type: Number,
      required: true,
    },
  },
  data: function () {
    return {
      plotItems: [
        { information: "allow_forking", chartData: null },
        { information: "archived", chartData: null },
        { information: "disabled", chartData: null },
        { information: "fork", chartData: null },
        { information: "has_discussions", chartData: null },
        { information: "has_downloads", chartData: null },
        { information: "has_issues", chartData: null },
        { information: "has_pages", chartData: null },
        { information: "has_projects", chartData: null },
        { information: "has_wiki", chartData: null },
        { information: "is_template", chartData: null },
        { information: "web_commit_signoff_required", chartData: null },
      ] as PlotItem[],
    };
  },
  watch: {
    reloadWatcher() {
      this.load();
    },
  },
  async mounted() {
    this.load();
  },
  methods: {
    load(): void {
      this.plotItems.forEach((item) => {
        item.chartData = null;
        this.fetchData(this.username, item);
      });
    },
    async fetchData(username: string, item: PlotItem): Promise<void> {
      try {
        const resp = await fetch(
          import.meta.env.VUE_APP_BACKEND_ROOT_ENDPOINT +
            `${username}/repos/plot/${item.information}`,
        );
        item.chartData = await resp.json();
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    },
  },
});
</script>

<style scoped>
.plotly-chart {
  margin: 20px;
  border: 1px solid #ccc;
  border-radius: 50px;
  background-color: transparent;
  height: 325px;
  min-width: 325px;
  max-width: 40%;
}

.margin-up {
  margin-top: 20px;
}
.center-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-around;
}

.justify-center {
  justify-content: center;
}
</style>
