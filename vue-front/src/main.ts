import "@fontsource-variable/inter/wght.css";
import "./style.css";

import { createApp } from "vue";

import App from "./App.vue";
import { router } from "./router";

createApp(App).use(router).mount("#app");
