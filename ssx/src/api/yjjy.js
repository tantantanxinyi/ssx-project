import { get, post, downloadFile, myPostWithCancle } from "@/utils/request";
import { bmtxCode } from "@/utils/common";

//意见建议所有请求均不根据右上角来源渠道过滤，使用自己的查询条件

//分页查询意见建议 非聚合
export const pageList = (params) => {
  return post("/ssx/advice/pageList", params);
};

//分页查询意见建议 聚合
export const pageGroup = (params) => {
  return myPostWithCancle("/ssx/advice/pageGroup", params);
};

//工单详情
export const getDetail = (id) => {
  return get("/ssx/advice/detail?id=" + id, {});
};

//自定义查询标签
export const labelTree = () => {
  return get("/ssx/advice/labels", {});
};

//数据预览
export const dataPreview = (params) => {
  return post("/ssx/advice/dataPreview", params);
};

//数据预览右上角总量数据
export const dataPreviewTotal = (params) => {
  return post("/ssx/advice/dataPreviewTotal", params);
};

//趋势图
export const trendChart = (params) => {
  return post("/ssx/advice/trendChart", params);
};

//地域top5
export const areaTop5 = (params) => {
  return post(
    "/ssx/advice/areaDepartmentTop5",
    Object.assign({ searchType: "province" }, params)
  );
};

//部门条线top5
export const departmentTop5 = (params) => {
  return post(
    "/ssx/advice/areaDepartmentTop5",
    Object.assign({ searchType: bmtxCode }, params)
  );
};

//意见top10
export const suggestionsTop10 = (params) => {
  return post("/ssx/advice/suggestionsTop10", params);
};

//意见来源渠道分组
export const suggestionsSource = (params) => {
  return post("/ssx/advice/suggestionsSource", params);
};

// 下载
export const downloadList = (name, params) => {
  return downloadFile(name, "/ssx/advice/download", params, "1万");
};
