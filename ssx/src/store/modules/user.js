import {
  getUserResourceApi,
  getUserAndAreaApi,
  getUserMenuApi
} from "@/api/user";
import { getAppUrls } from "@/api/wtfx";
const user = {
  namespaced: true,
  state: {
    info: null,
    menu: [],
    urls: {}
  },
  mutations: {
    saveInfo(state, info) {
      state.info = info;
    },
    saveMenu(state, menu) {
      state.menu = menu;
    },
    saveUrls(state, urls) {
      state.urls = urls;
    }
  },
  actions: {
    async getUserInfo({ commit }) {
      const res = await getUserAndAreaApi();
      if (res.data) {
        const { areaCode, ...rest } = res.data;
        commit("saveInfo", {
          ...rest,
          areaCode: Number(areaCode)
        });
      } else {
        commit("saveInfo", null);
      }
    },
    async getMenuData({ commit }) {
      const res = await getUserMenuApi();
      commit("saveMenu", res.data || []);
    },
    async getUrls({ commit }) {
      const res = await getAppUrls();
      commit("saveUrls", res.data || {});
    }
  }
};

export default user;
