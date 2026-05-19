import { get, post, downloadFile } from "@/utils/request";

//按政策-政策文件列表分页查询
export const getPolicyFileListApi = (params) => {
  return post("/ssx/solveAhead/pagePolicyFile", params);
};

//按政策-将诉人群预判（获取标签）
export const policyPredictDemandPersonApi = (params) => {
  return post("/ssx/solveAhead/policyPredictDemandPerson", params);
};

//按政策-可能影响人群
export const getAffectPeopleApi = (params) => {
  return post("/ssx/solveAhead/getAffectPeople", params);
};

//将诉人群下载
export const downloadDemanTaxpayerApi = (name, params) => {
  return downloadFile(
    name,
    "/ssx/solveAhead/downloadDemandTaxpayer",
    params,
    "50万"
  );
};

//按政策-相关视频
export const getPolicyKnowledgeApi = (params) => {
  return post("/ssx/solveAhead/getPolicyVideos", params);
};

//按政策-关联政策列表查询
export const getPolicyRelatedFileListApi = (params) => {
  return post("/ssx/solveAhead/getPolicyRelatedFileList", params);
};

//按政策-关联政策热点诉求top10
export const pagePolicyHotDemandApi = (params) => {
  params.pageNum = 1;
  params.pageSize = 10;
  return pageHotDemandApi(params);
};

//政策文件-标签图谱（历史诉求人群分布）top5
export const getPolicyLabelAtlasApi = (params) => {
  return post("/ssx/solveAhead/getPolicyLabelAtlas", params);
};

//按诉求-分页查询热点诉求
export const pageHotDemandApi = (params) => {
  return post("/ssx/solveAhead/pageHotDemand", params);
};

//按诉求-上升较快诉求
export const pageRiseHotDemandApi = (params) => {
  params.hotType = "2";
  return pageHotDemandApi(params);
};

//按诉求-热点诉求下载
export const downloadHotDemandListApi = (name, params, limit) => {
  return downloadFile(
    name,
    "/ssx/solveAhead/downloadHotDemandList",
    params,
    limit
  );
};

//按诉求-上升较快诉求-当前热点的topN区域
export const getHotspotTopNAreaApi = (params) => {
  return post("/ssx/solveAhead/getHotspotTopNArea", params);
};

//按诉求-将诉人群预判（获取标签）
export const hotPredictDemandPersonApi = (params) => {
  return post("/ssx/solveAhead/hotPredictDemandPerson", params);
};

// //诉求预判-诉求参考答案
// export const getDemandAnswerApi = (text) => {
//   return post("/ssx/solveAhead/getDemandAnswer", { text: text });
// };

//诉求预判-保存推送网页内容
export const saveAppealPredictionApi = (params) => {
  return post("/ssx/solveAhead/saveAppealPrediction", params);
};

//诉求预判-查询推送网页内容
export const getAppealPredictionApi = (id) => {
  return get("/ssx/solveAhead/open/getAppealPrediction?id=" + id, {});
};

//推送网页-文字客服-视频知识top5
export const tcsrKnowledgeTop5Api = () => {
  return post("/ssx/solveAhead/open/tcsrKnowledgeTop5", {});
};

//将诉人群预判（根据标签获取诉求量）
export const predictDemandPersonApi = (params) => {
  return post("/ssx/solveAhead/predictDemandPerson", params);
};

export const getHotDemandTimeInterval = (params) => {
  return post("/ssx/solveAhead/getHotDemandTimeInterval", params);
};
