import { createApp } from "vue";
import "./assets/style/style.scss";
import "./assets/style/tailwind.css";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import { router } from "./router";
import components from "./components";
import App from "./App.vue";
import "jsmind/style/jsmind.css";
//import buttonPerm from "./directives/buttonPerm";

import store from "./store";

import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import "@/assets/iconfont/iconfont.css";
import "@/assets/iconfont2/iconfont.css";
import "@/utils/math.js";

const app = createApp(App);
app.use(router);
app.use(store);
app.use(ElementPlus);
app.use(components);
//app.directive("hasMenuPerm", buttonPerm);
//注册el+图标组件
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}
app.mount("#app");
