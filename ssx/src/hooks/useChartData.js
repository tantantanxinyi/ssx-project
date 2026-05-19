import { getImageByDom } from "@/utils";

export const getData = (domRef, data, isEcharts) => {
  return new Promise(async (resolve, reject) => {
    try {
      let result = {
        src: "",
        data: data.value
      };
      if (!isEcharts) {
        result.src = await getImageByDom(domRef.value);
      } else {
        result.src = domRef.value.getImage();
      }
      resolve(result);
    } catch (e) {
      console.log(data.value, isEcharts);
      console.log(e);
      reject(e);
    }
  });
};
