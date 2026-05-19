import { post, get, downloadFile } from "@/utils/request";

//所有请求均不根据右上角来源渠道过滤

//自定义查询标签
export const labelTree = () => {
  return get("/ssx/complaint/tssjLabelTree", {});
};

//数据概览总量
export const dataPreviewTotal = (params) => {
  return post("/ssx/complaint/dataPreviewTotal", params);
};

//数据概览分类（问题类型一级）
export const dataPreview = (params) => {
  return post("/ssx/complaint/dataPreview", params);
};

//趋势图
export const trendChart = (params) => {
  return post("/ssx/complaint/trendChart", params);
};

//地域top5
export const areaTop5 = (params) => {
  return post("/ssx/complaint/areaTop5", params);
};

//所属部门top5
export const departmentTop5 = (params) => {
  return post("/ssx/complaint/departmentTop5", params);
};

//投诉事件top10
export const top10 = (params) => {
  return post("/ssx/complaint/top10", params);
};

//投诉来源渠道分组
export const groupSourceChannel = (params) => {
  return post("/ssx/complaint/groupSourceChannel", params);
};

//涉税业务分组
export const groupTaxBusiness = (params) => {
  return post("/ssx/complaint/groupTaxBusiness", params);
};

//分页查询
export const pageList = (params) => {
  return post("/ssx/complaint/pageList", params);
};

//工单详情
export const getDetail = (id) => {
  return get("/ssx/complaint/detail?businessId=" + id, {});
};

//下载
export const downloadList = (name, params) => {
  return downloadFile(name, "/ssx/complaint/download", params, "1万");
};

// //加入典型
// export const saveTypical = (id) => {
//   return get("/ssx/complaint/saveTypical", { businessId: id });
// };

// //取消典型
// export const delTypical = (id) => {
//   return get("/ssx/complaint/delTypical", { businessId: id });
// };

// //报告使用：根据当前查询条件，查询加入典型的投诉事件
// export const queryTypical = (params) => {
//   return post("/ssx/complaint/queryTypical", params);
// };

//报告使用：按区域分组
export const reportGroupArea = (params) => {
  return post("/ssx/complaint/reportGroupArea", params);
};

//报告使用：按涉税业务分组
export const reportGroupTaxBusiness = (params) => {
  return post("/ssx/complaint/reportGroupTaxBusiness", params);
};

//报告使用：按问题类型一二级分组
export const reportGroupIssueType = (params) => {
  return post("/ssx/complaint/reportGroupIssueType", params);
};
