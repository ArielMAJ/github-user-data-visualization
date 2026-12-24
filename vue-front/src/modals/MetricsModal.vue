<template>
  <section class="metrics" aria-label="Repository metrics">
    <p v-if="error">Could not load the metrics. Try again in a few minutes.</p>
    <Loading v-else-if="repos === null" loading-component-choice="Dots" />
    <p v-else-if="repos.length === 0">No public repositories to show yet.</p>
    <template v-else>
      <h2>Repository metrics</h2>
      <p class="subtitle">
        Based on the {{ repos.length }} most recently updated repositories.
        Languages and creation dates ignore forks.
      </p>
      <dl class="tiles">
        <div v-for="tile in tiles" :key="tile.label" class="tile">
          <dt>{{ tile.label }}</dt>
          <dd>{{ tile.value }}</dd>
        </div>
      </dl>
      <div class="charts">
        <div v-for="chart in charts" :key="chart.id" class="chart">
          <h3>{{ chart.title }}</h3>
          <PlotlyChart
            :div-id="chart.id"
            :chart-data="chart.data"
            :layout="chart.layout"
            :config="{ responsive: true, displayModeBar: false }"
            height="300px"
          />
        </div>
      </div>
    </template>
  </section>
</template>

<script lang="ts">
import type { Layout } from "plotly.js";
import { defineComponent } from "vue";

import Loading from "../components/Loading.vue";
import PlotlyChart from "../components/PlotlyChart.vue";
import type { Chart, GitHubRepo } from "../types";

/** A name and how many times it appears */
type Entry = [name: string, value: number];

type CountKey = "stargazers_count" | "forks_count" | "open_issues_count";

const MAX_REPOS = 300;
const MAX_BARS = 8;
const BAR_COLOR = "#3987e5";
const TEXT_COLOR = "#e0e0e0";

const sum = (repos: GitHubRepo[], key: CountKey) =>
  repos.reduce((total, repo) => total + (repo[key] || 0), 0);

const countBy = <T,>(values: T[]): [T, number][] => {
  const counts = new Map<T, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
  return [...counts];
};

const top = (entries: Entry[]) =>
  entries.sort((a, b) => b[1] - a[1]).slice(0, MAX_BARS);

const shorten = (text: string) =>
  text.length > 22 ? `${text.slice(0, 21)}…` : text;

const baseLayout: Partial<Layout> = {
  paper_bgcolor: "transparent",
  plot_bgcolor: "transparent",
  font: { color: TEXT_COLOR, size: 13 },
  bargap: 0.35,
  dragmode: false,
  showlegend: false,
};

const hiddenAxis: Partial<Layout["xaxis"]> = {
  visible: false,
  fixedrange: true,
  rangemode: "tozero",
};

// Ranked categories read best as horizontal bars, with the largest on top
const rankingChart = (
  id: string,
  title: string,
  unit: string,
  entries: Entry[],
): Chart => {
  const rows = [...entries].reverse();
  return {
    id,
    title,
    data: [
      {
        type: "bar",
        orientation: "h",
        x: rows.map(([, value]) => value),
        y: rows.map(([name]) => name),
        text: rows.map(([, value]) => value.toLocaleString("en-US")),
        textposition: "outside",
        cliponaxis: false,
        marker: { color: BAR_COLOR },
        hovertemplate: `%{y}: %{x:,} ${unit}<extra></extra>`,
      },
    ],
    layout: {
      ...baseLayout,
      margin: { l: 10, r: 50, t: 10, b: 10 },
      xaxis: hiddenAxis,
      yaxis: {
        automargin: true,
        fixedrange: true,
        type: "category",
        tickvals: rows.map(([name]) => name),
        ticktext: rows.map(([name]) => `${shorten(name)}  `),
      },
    },
  };
};

const yearChart = (years: number[]): Chart => {
  const counts = new Map(countBy(years));
  const first = Math.min(...years);
  const last = Math.max(...years);
  // Keep the years without new repositories, so gaps stay visible
  const labels = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const values = labels.map((year) => counts.get(year) || 0);
  return {
    id: "metrics-years",
    title: "Repositories created per year",
    data: [
      {
        type: "bar",
        x: labels.map(String),
        y: values,
        text: values.map(String),
        textposition: "outside",
        cliponaxis: false,
        marker: { color: BAR_COLOR },
        hovertemplate: "%{x}: %{y} repositories<extra></extra>",
      },
    ],
    layout: {
      ...baseLayout,
      margin: { l: 10, r: 10, t: 25, b: 30 },
      xaxis: { type: "category", fixedrange: true },
      yaxis: hiddenAxis,
    },
  };
};

export default defineComponent({
  name: "MetricsModal",
  components: {
    Loading,
    PlotlyChart,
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
      repos: null as GitHubRepo[] | null,
      error: false,
      requestId: 0,
    };
  },
  computed: {
    ownRepos(): GitHubRepo[] {
      return (this.repos ?? []).filter((repo) => !repo.fork);
    },
    languages(): Entry[] {
      return top(countBy(this.ownRepos.flatMap((repo) => repo.language ?? [])));
    },
    tiles(): { label: string; value: string }[] {
      const repos = this.repos ?? [];
      const lastPush = repos
        .flatMap((repo) => repo.pushed_at ?? [])
        .sort()
        .pop();
      return [
        {
          label: "Stars received",
          value: sum(repos, "stargazers_count").toLocaleString("en-US"),
        },
        {
          label: "Times forked",
          value: sum(repos, "forks_count").toLocaleString("en-US"),
        },
        {
          label: "Open issues and PRs",
          value: sum(repos, "open_issues_count").toLocaleString("en-US"),
        },
        {
          label: "Main language",
          value: this.languages[0]?.[0] ?? "None",
        },
        {
          label: "Last push",
          value: lastPush
            ? new Date(lastPush).toLocaleDateString("en-US", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "None",
        },
      ];
    },
    charts(): Chart[] {
      const repos = this.repos ?? [];
      const charts: Chart[] = [];
      if (this.languages.length) {
        charts.push(
          rankingChart(
            "metrics-languages",
            "Repositories by main language",
            "repositories",
            this.languages,
          ),
        );
      }
      const starred = top(
        repos
          .filter((repo) => repo.stargazers_count > 0)
          .map((repo): Entry => [repo.name, repo.stargazers_count]),
      );
      if (starred.length) {
        charts.push(
          rankingChart(
            "metrics-stars",
            "Most starred repositories",
            "stars",
            starred,
          ),
        );
      }
      const years = this.ownRepos.map((repo) =>
        new Date(repo.created_at).getUTCFullYear(),
      );
      if (years.length) charts.push(yearChart(years));
      const topics = top(countBy(repos.flatMap((r) => r.topics || [])));
      // Topics used only once say nothing about the account
      if (topics.length && topics[0][1] > 1) {
        charts.push(
          rankingChart(
            "metrics-topics",
            "Most used topics",
            "repositories",
            topics,
          ),
        );
      }
      return charts;
    },
  },
  watch: {
    reloadWatcher() {
      this.load();
    },
  },
  mounted() {
    this.load();
  },
  methods: {
    async load(): Promise<void> {
      const requestId = ++this.requestId;
      this.repos = null;
      this.error = false;
      try {
        const response = await fetch(
          import.meta.env.VUE_APP_BACKEND_ROOT_ENDPOINT +
            `${this.username}/repos/${MAX_REPOS}`,
        );
        const data: unknown = await response.json();
        // A newer search started while this one was loading
        if (requestId !== this.requestId) return;
        if (!response.ok || !Array.isArray(data)) {
          throw new Error("Unexpected response");
        }
        this.repos = data as GitHubRepo[];
      } catch (error) {
        console.error("Error fetching data:", error);
        if (requestId === this.requestId) this.error = true;
      }
    },
  },
});
</script>

<style scoped>
.metrics {
  box-sizing: border-box;
  max-width: 1100px;
  /* Tall enough to scroll to while the data loads */
  min-height: 100vh;
  margin: 0 auto;
  padding: 20px;
  color: #fff;
}

.subtitle {
  margin-bottom: 20px;
  color: #bdbdbd;
  font-size: 0.9rem;
}

.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.tile,
.chart {
  border: 1px solid #555;
  border-radius: 24px;
  padding: 16px;
}

.tile dt {
  color: #bdbdbd;
  font-size: 0.85rem;
}

.tile dd {
  margin: 4px 0 0;
  font-size: 1.4rem;
  font-weight: bold;
}

.charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 400px), 1fr));
  gap: 16px;
}

.chart {
  min-width: 0;
}
</style>
