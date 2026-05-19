const base = import.meta.env.VITE_APP_BASE;

export const fetchMap = async (code) => {
  const url = `${base}sources/${code}.json`;
  return fetch(url, {
    headers: {
      "Cache-Control": "no-cache"
    }
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(response.statusText);
      }
      return response.json();
    })
    .then((data) => ({ data }))
    .catch((e) => {
      throw e;
    });
};

export const dealMapJson = async (code, fn) => {
  const municipalityCode = ["11", "12", "31", "50"];
  let times = 0;
  const tryFetch = async (currentCode) => {
    try {
      const res = await fetchMap(currentCode);
      return res;
    } catch (e) {
      times += 1;
      if (times > 5) {
        throw new Error(`超过最大重试次数(5次)，无法获取地图资源`);
      }
      const strCode = currentCode.toString();
      let parentCode = strCode;
      if (municipalityCode.includes(strCode.slice(0, 2))) {
        parentCode = strCode.slice(0, 2) + "0000"; // 直辖市
      } else if (strCode.slice(4) !== "00") {
        parentCode = strCode.slice(0, 4) + "00"; // 普通区县
      } else {
        throw new Error(`无法找到上级地图资源`);
      }
      console.warn(e);
      console.warn(
        `未读取到 areaCode 为 "${strCode}" 的地图资源，尝试读取上级地图资源，上级 areaCode 为 "${parentCode}"`
      );
      return tryFetch(parentCode);
    }
  };

  try {
    const res = await tryFetch(code);
    fn(res.data);
  } catch (e) {
    console.error("地图资源加载失败:", e);
    throw e;
  }
};
