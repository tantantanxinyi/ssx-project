import { myPost, downloadFile, myPostWithCancle } from "@/utils/request";

// 分页查询突发事件
export const pageListApi = (params) => {
  return myPostWithCancle("/ssx/event/pageList", params);
};

// 突发事件诉求量趋势
export const getSqlTrendsApi = (params) => {
  return myPost("/ssx/event/getSqlqs", params);
};

//异动事件-数据概览-诉求趋势图
export const dataPreviewTrendsApi = (params) => {
  return myPost("/ssx/event/dataPreviewTrends", params);
};

//异动事件-数据概览-区域分组统计
export const dataPreviewGroupAreaApi = (params) => {
  return myPost("/ssx/event/dataPreviewGroupArea", params);
};

//异动事件-数据概览-区域分组统计下载
export const downloadDataPreviewGroupAreaApi = (name, params) => {
  return downloadFile(
    name,
    "/ssx/event/downloadDataPreviewGroupArea",
    params,
    "1万"
  );
};

//异动事件-分页查询-下载
export const downloadPageListApi = (name, params) => {
  return downloadFile(name, "/ssx/event/downloadPageList", params, "1万");
};

//异动事件-关联原始诉求下载
export const downloadDemandListApi = (name, params) => {
  return downloadFile(name, "/ssx/event/downloadDemandList", params, "1万");
};

//异动事件-生成报告-获取下级地域诉求量及占比
export const reportGroupAreaApi = (params) => {
  return myPost("/ssx/event/reportGroupArea", params);
};

//异动事件-生成报告-获取下级地域解决率
export const reportGroupAreaSolveApi = (params) => {
  return myPost("/ssx/event/reportGroupAreaSolve", params);
};
