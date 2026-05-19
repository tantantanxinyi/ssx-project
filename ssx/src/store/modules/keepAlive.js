const keepAlive = {
  namespaced: true,
  state: {
    keepAliveIncludes: []
  },
  mutations: {
    setKeepAliveIncludes(state, name) {
      if (name && !state.keepAliveIncludes.includes(name)) {
        state.keepAliveIncludes.push(name);
      }
    },
    deleteKeepAliveIncludes(state, name) {
      if (name) {
        state.keepAliveIncludes = state.keepAliveIncludes.filter((item) => {
          return item !== name;
        });
      }
    }
  },
  actions: {
    set({ commit }, name) {
      commit("setKeepAliveIncludes", name);
    },
    del({ commit }, name) {
      commit("deleteKeepAliveIncludes", name);
    }
  }
};

export default keepAlive;
