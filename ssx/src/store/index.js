import { createStore } from "vuex";
import areaTree from "./modules/areaTree";
import labelTree from "./modules/labelTree";
import user from "./modules/user";
import keepAlive from "./modules/keepAlive";
import chat from "./modules/chat";
const store = createStore({
  modules: {
    user,
    areaTree,
    labelTree,
    keepAlive,
    chat
  }
});

export default store;
