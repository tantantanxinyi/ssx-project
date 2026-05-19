import { createRouter, createWebHistory } from "vue-router";
import { routes, open, notFound } from "./routes";
import store from "@/store";
import keepAliveOptions from "./keepAlive";
import { cloneDeep } from "lodash";
import { ElMessageBox } from "element-plus";

const setKeepAlive = (to, from) => {
  keepAliveOptions.forEach((optArray) => {
    const fromName = optArray[0];
    const toName = Array.isArray(optArray[1]) ? optArray[1] : [optArray[1]];
    //从组件A到组件B，缓存 A
    //从组件A到其他组件，删除缓存A
    if (from.name === fromName) {
      if (toName[0] === "*") {
        store.dispatch("keepAlive/set", fromName);
      } else {
        if (toName.includes(to.name)) {
          store.dispatch("keepAlive/set", fromName);
        } else {
          store.dispatch("keepAlive/del", fromName);
        }
      }
    }
  });
};

//将路由按key 拆成需要权限和不需要权限的
//需要权限的 根据 uap 的返回，匹配后动态添加
const permRoutes = routes[0].children.filter((item) => {
  return typeof item.meta?.key !== "undefined";
});

const unpermRoutes = routes[0].children.filter((item) => {
  return typeof item.meta?.key === "undefined";
});

let defaultRoutes = cloneDeep(routes);
defaultRoutes[0].children = [...unpermRoutes];

export const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_BASE),
  routes: [...defaultRoutes, ...open, ...notFound]
});

export const isOpen = () => {
  return window.location.href.indexOf("/open/") !== -1;
};

const useLogin = () => {
  return import.meta.env.VITE_APP_USE_LOGIN !== "false";
};

const addRoutes = async () => {
  if (isOpen()) {
    return;
  }
  //根据 uap 返回的路由匹配
  let res = [];
  if (!useLogin()) {
    res = permRoutes;
  } else {
    //获取用户菜单
    await store.dispatch("user/getMenuData");
    //获取用户权限按钮
    //await store.dispatch("user/getButtonData");
    const menu = store.state.user.menu;
    //const button = store.state.user.button;
    if (menu.length) {
      const findMenu = (nodes) => {
        nodes.forEach((item) => {
          let target = permRoutes.find((pr) => {
            return pr.meta?.key === item.value;
          });
          if (target) {
            res.push(target);
          }
          if (item.nodes && item.nodes.length) {
            findMenu(item.nodes);
          }
        });
      };
      findMenu(menu[0]?.nodes || []);
    }
    // if (button.length) {
    //   button.forEach((item) => {
    //     let target = permRoutes.find((pr) => {
    //       return pr.meta?.key === item.value;
    //     });
    //     if (target) {
    //       res.push(target);
    //     }
    //   });
    // }
    //暂时关闭权限校验
    //res = permRoutes;
  }
  if (res.length) {
    res.forEach((item) => {
      router.addRoute("Layout", item);
    });
  }
};

await addRoutes();

router.beforeEach(async (to, from, next) => {
  setKeepAlive(to, from);
  ElMessageBox.close();
  next();
});
