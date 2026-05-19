import { getTags, getTags2 } from "@/api/wtfx";
const labelTree = {
  namespaced: true,
  state: {
    data: [],
    data2: []
  },
  mutations: {
    saveData(state, data) {
      state.data = data;
    },
    saveData2(state, data) {
      state.data2 = data;
    }
  },
  actions: {
    async getData({ commit }) {
      const res = await getTags();
      commit("saveData", res.data || []);
    },
    async getData2({ commit }) {
      const res = await getTags2();
      commit("saveData2", res.data || []);
    }
  }
};

export default labelTree;
