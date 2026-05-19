import { RoleMap } from "@/hooks/useWebsocket";
const chat = {
  namespaced: true,
  state: {
    dialogList: [
      {
        sid: "",
        rorle: RoleMap.Assistant,
        content: "您好，我是您的智能AI助理，您有什么需要咨询的问题可以向我提问"
      }
    ],
    optionIndex: 0
  },
  mutations: {
    saveOrUpdate(state, data) {
      const { sid, content } = data;
      const index = state.dialogList.findIndex((item) => {
        return item.sid && item.sid === sid;
      });
      if (index === -1) {
        state.dialogList.push(data);
      } else {
        state.dialogList[index].content += content;
      }
    },
    saveOptionIndex(state, index) {
      state.optionIndex = index;
    }
  }
};

export default chat;
