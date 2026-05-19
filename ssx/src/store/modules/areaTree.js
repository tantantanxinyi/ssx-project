import { getAreaTree, getAllAreaTree } from "@/api/wtfx";
const areaTree = {
  namespaced: true,
  state: {
    data: [],
    allAreaData: []
  },
  mutations: {
    saveData(state, data) {
      state.data = data;
    },
    saveAllAreaData(state, data) {
      state.allAreaData = data;
    }
  },
  actions: {
    async getData({ commit }) {
      const res = await getAreaTree();
      commit("saveData", res.data || []);
    },
    async getAllAreaData({ commit }) {
      const res = await getAllAreaTree();
      commit("saveAllAreaData", res.data || []);
    }
  }
};

export default areaTree;
