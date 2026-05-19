import {
  get,
  post,
  downloadFile,
  myPost,
  myPostWithCancle
} from "@/utils/request";

export const saveDraft = (params) => {
  return post("/ssx/tempReport/saveDraft", params);
};

export const saveReport = (params) => {
  return post("/ssx/tempReport/saveReport", params);
};

export const getReportList = (params) => {
  return get("/ssx/tempReport/getReportList", params);
};

export const getOneReport = (id) => {
  return get(`/ssx/tempReport/getOneReport?id=${id}`);
};

export const deleteReport = (id) => {
  return get(`/ssx/tempReport/deleteReport?id=${id}`);
};

export const downloadReport = (title, id) => {
  return downloadFile(title, `/ssx/tempReport/downloadReport?id=${id}`, "1万");
};

export const shareReport = (params) => {
  return post(`/ssx/tempReport/share`, params);
};

//热点问题下钻
export const hotQuestionDrillDownApi = (params) => {
  return myPost("/ssx/rhfx/hotQuestionDrillDown", params);
};

//热点问题详情查看
export const hotQuestionDetailApi = (rawId) => {
  return get(`/ssx/rhfx/hotQuestionDetail?rawId=${rawId}`);
};

//生成报告：热点问题、事件、意见建议 聚类数据对应的原始诉求
export const getClusterRawDataApi = (params) => {
  return myPost("/ssx/rhfx/getClusterRawData", params);
};

//分页查询典型案例
export const pageTypicalApi = (params) => {
  return myPostWithCancle("/ssx/rhfx/pageTypical", params);
};

//典型案例详情
export const detailTypicalApi = (id) => {
  return get(`/ssx/rhfx/detailTypical?id=${id}`);
};
