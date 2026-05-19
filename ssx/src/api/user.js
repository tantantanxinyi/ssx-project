import { get } from "@/utils/request";

export const getUserAndAreaApi = () => {
  return get("/uap/getUserAndArea");
};

export const getUserResourceApi = () => {
  return get("/uap/getUserResource");
};

export const getUserMenuApi = () => {
  return get("/uap/getUserMenu");
};

export const logoutApi = () => {
  return get("/uap/logout");
};
