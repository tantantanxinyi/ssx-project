import store from "@/store";
import { useLogin } from "@/utils";
//按钮权限 前缀
// export const indexMenuKey = [
//   {
//     name: "智能分析",
//     value: "/ssx/analysis"
//   },
//   {
//     name: "未诉先办",
//     value: "/ssx/handle"
//   },
//   {
//     name: "数智答疑",
//     value: "/smart/qa"
//   },
//   {
//     name: "互动助手",
//     value: "/interactive/assistant"
//   }
// ];
//是否有按钮权限

// //是否有首页链接权限
// export const hasIndexPerm = (name) => {
//   //没开启登录 直接返回true
//   if (!useLogin()) {
//     return true;
//   }
//   const menus = store.state.user.menu || [];
//   const target = indexMenuKey.find((item) => {
//     return item.name === name;
//   });
//   const { value } = target;
//   const flag = (menus[0]?.nodes || []).some((item) => {
//     return item.value === value && item.nodes && item.nodes.length;
//   });
//   return flag;
// };

export const hasMenuPerm = (value) => {
  //没开启登录 直接返回true
  if (!useLogin()) {
    return true;
  }
  const menu = store.state.user.menu || [];
  let isFind = false;
  const findMenu = (nodes) => {
    nodes.forEach((item) => {
      if (item.nodes && item.nodes.length) {
        findMenu(item.nodes);
      } else {
        if (item.value === value) {
          isFind = true;
        }
      }
    });
  };
  findMenu(menu[0]?.nodes || []);
  return isFind;
};
