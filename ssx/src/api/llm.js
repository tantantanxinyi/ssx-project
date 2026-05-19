import { post } from "@/utils/request";

//大模型打标签
export function getHitLabels(question) {
  return post("/ssx/llmData/getHitLabels", { text: question });
}

//大模型命中关键词
export function getHitKeyword(question) {
  return post("/ssx/llmData/getHitKeyword", { text: question });
}

export const getHitLabelsAndKeyword = async (question) => {
  let { data } = await getHitLabels(question || "");
  let { data: data2 } = await getHitKeyword(question || "");
  const { areaIds, labelIds } = data;
  let areaId = "";
  let keyword = "";
  areaId = areaIds.length ? areaIds[0] : "";
  // labelIds = labelIds2.filter((item) => {
  //   //看以前的逻辑 应该是地域可能为空
  //   //但是感觉地域不太可能为空
  //   if (!areaId) {
  //     return item !== 23;
  //   }
  //   return true;
  // });
  keyword = data2;
  return {
    areaId,
    labelIds,
    keyword
  };
};

//大模型：判断输入内容是否和税费相关
export function checkAnalysisContentApi(content) {
  return post("/ssx/llmData/checkAnalysisContent", { text: content });
}
