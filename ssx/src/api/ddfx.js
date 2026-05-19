import { myPost, downloadFile, myPostWithCancle } from "@/utils/request";

//分页查询堵点分析
export const pageListApi = (params) => {
  return myPostWithCancle("/ssx/blockPoint/pageList", params);
};

//堵点-趋势图
export const getTrendsApi = (params) => {
  return myPost("/ssx/blockPoint/getTrends", params);
};

//堵点-分析
export const getAnalysisApi = (params) => {
  return myPost("/ssx/blockPoint/getAnalysis", params);
};

//堵点-意见建议
export const getOpinionApi = (params) => {
  return myPost("/ssx/blockPoint/getOpinion", params);
};

//堵点-数据概览-诉求趋势图
export const dataPreviewTrendsApi = (params) => {
  return myPost("/ssx/blockPoint/dataPreviewTrends", params);
};

//堵点-数据概览-区域分组统计
export const dataPreviewGroupAreaApi = (params) => {
  return myPost("/ssx/blockPoint/dataPreviewGroupArea", params);
};

//堵点-数据概览-区域分组统计下载
export const downloadDataPreviewGroupAreaApi = (name, params) => {
  return downloadFile(
    name,
    "/ssx/blockPoint/downloadDataPreviewGroupArea",
    params,
    "1万"
  );
};

//堵点-分页查询-下载
export const downloadPageListApi = (name, params) => {
  return downloadFile(name, "/ssx/blockPoint/downloadPageList", params, "1万");
};

//堵点-关联原始诉求下载
export const downloadDemandListApi = (name, params) => {
  return downloadFile(
    name,
    "/ssx/blockPoint/downloadDemandList",
    params,
    "1万"
  );
};
