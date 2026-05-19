import { guid } from "@/utils/guid";
export const useLongParams = () => {
  return {
    save: (params) => {
      const uuid = guid.newGUID();
      localStorage.setItem(
        `long-params-${uuid}`,
        JSON.stringify({
          data: params.toString(),
          time: new Date().getTime()
        })
      );
      return uuid;
    },
    get: (uuid) => {
      let str = localStorage.getItem(`long-params-${uuid}`);
      try {
        const { data } = JSON.parse(str);
        return data;
      } catch (error) {
        return "";
      }
    },
    clearExpired: () => {
      const now = new Date().getTime();
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith("long-params-")) {
          const { time } = JSON.parse(localStorage.getItem(key));
          //以前存的 不管了
          if (!time) {
            continue;
          }
          // 过期时间设置为1天
          if (now - time > 1000 * 60 * 60 * 24) {
            localStorage.removeItem(key);
          }
        }
      }
    }
  };
};
