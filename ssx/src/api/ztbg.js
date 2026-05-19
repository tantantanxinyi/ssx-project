import { post, get, downloadFile } from "@/utils/request";

//保存专题报告
export const saveReportApi = (params) => {
  return post("/ssx/report/save", params);
};

//分页查询专题报告列表
export const pageListReportApi = (params) => {
  return post("/ssx/report/pageList", params);
};

//下载专题报告列表
export const downloadReportApi = (title, params) => {
  return downloadFile(title, "/ssx/report/download", params, "1万");
};

//上传报告
export const uploadFileApi = (params) => {
  return post("/ssx/file/upload", params);
};

//下载报告
export const downloadFileApi = (title, fileId) => {
  downloadFile(title, `/ssx/file/download?fileId=${fileId}`, "1万");
};

export const downloadBatchApi = (title, params) => {
  return downloadFile(title, "/ssx/file/downloadBatch", params, "1万");
};

//删除报告
export const deleteFileApi = (params) => {
  return post("/ssx/file/delete", params);
};

//我的报告
export const pageListMyReportApi = (params) => {
  return post("ssx/tempReport/page", params);
};

export const downloadMyBatchApi = (title, params) => {
  return downloadFile(title, "/ssx/tempReport/downloadBatch", params, "1万");
};

//导出
export const exportMyReportApi = (title, params) => {
  return downloadFile(title, "/ssx/tempReport/downloadList", params, "1万");
};

export const businessTypeApi = () => {
  return get("ssx/tempReport/getReportType");
};
