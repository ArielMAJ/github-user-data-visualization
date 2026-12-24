<template>
  <div class="app justify-center">
    <!-- <v-responsive class="mx-auto" max-width="344"> -->
    <v-responsive id="search-bar" max-width="700">
      <v-text-field
        v-model="username"
        label="Search for a GitHub username"
        hint="Write a GitHub username to visualize their account information"
        placeholder="ArielMAJ"
        clearable
        clear-icon="mdi-close-circle"
        type="text"
        variant="solo-filled"
        @keyup.enter="
          pressedEnter = true;
          search();
        "
        @click:clear="cardOpen = false"
      >
      </v-text-field>
    </v-responsive>
    <UserCard
      v-if="cardOpen"
      :username="username ?? ''"
      :reload-watcher="reloadCount"
      :example-usernames="exampleUsernames"
    />
    <div v-else class="examples">
      <h3 class="text-center">Or choose one of the following</h3>
      <div class="chips">
        <v-chip
          v-for="exampleUsername in exampleUsernames"
          :key="exampleUsername"
          @click="
            clickedFastSearch = true;
            username = exampleUsername;
            search();
          "
        >
          {{ exampleUsername }}
        </v-chip>
      </div>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from "vue";

import UserCard from "./components/UserCard.vue";
import { debounce } from "./debounce";

export default defineComponent({
  name: "App",
  components: {
    UserCard,
  },
  data: function () {
    return {
      cardOpen: false,
      // The clear button of the search sets it to null
      username: "" as string | null,
      reloadCount: 0,
      exampleUsernames: new Set<string>([
        "arielmaj",
        "tauanesales",
        "torvalds",
        "octocat",
        "defunkt",
        "wouerner",
        "mojombo",
        "cs50",
      ]),
      clickedFastSearch: false,
      pressedEnter: false,
    };
  },
  created() {
    this.$watch(
      "username",
      debounce(() => this.searchTyped(), 1500),
    );
  },
  methods: {
    searchTyped(): void {
      if (this.username === "" || this.username === null) {
        this.cardOpen = false;
        return;
      }
      if (this.clickedFastSearch) {
        this.clickedFastSearch = false;
        return;
      }
      if (this.pressedEnter) {
        this.pressedEnter = false;
        return;
      }
      this.search();
    },
    search(): void {
      if (this.username === "" || this.username === null) {
        this.cardOpen = false;
        return;
      }
      this.reloadCount++;
      this.cardOpen = true;
    },
  },
});
</script>

<style>
.app {
  font-family: "Avenir", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  background-color: black;
  min-height: 100vh;
  min-width: 100vw;
  max-width: 100vw;
  margin: 0;
  position: absolute;
}

body {
  scroll-behavior: smooth;
  overflow-x: hidden;
  min-width: 100vw;
  max-width: 100vw;

  margin: 0;
  padding: 0;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.examples {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 16px;
}

.examples h3 {
  margin-bottom: 12px;
}

.justify-center {
  justify-content: center;
}

.flex-row {
  display: flex;
  flex-direction: row;
  justify-content: center;
}

::-webkit-scrollbar {
  display: none;
}

#search-bar {
  margin: auto;
  margin-top: 20px;
}
</style>
