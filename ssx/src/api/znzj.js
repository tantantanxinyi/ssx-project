import { post, get, downloadFile } from "@/utils/request";

//所有请求均不根据右上角来源渠道过滤

//自定义查询标签
export const znzjLabelTreeApi = () => {
  return get("/ssx/aiInspect/znzjLabelTree", {});
};

//分页查询违规会话列表
export const pageIllegalDialogApi = (params) => {
  return post("/ssx/aiInspect/pageIllegalDialog", params);
};

//下载违规会话列表
export const downloadIllegalDialogApi = (name, params) => {
  return downloadFile(
    name,
    "/ssx/aiInspect/downloadIllegalDialog",
    params,
    "1万"
  );
};

//负面案例列表
export const listNegativeCaseApi = (requestId) => {
  return get(`/ssx/aiInspect/listNegativeCase?requestId=${requestId}`);
};

//负面案例人工审核
export const reviewIllegalDialogApi = (params) => {
  return post("/ssx/aiInspect/reviewIllegalDialog", params);
};

//违规数据概览-区域排名
export const groupAreaApi = (params) => {
  return post("/ssx/aiInspect/groupArea", params);
};

//违规数据概览-坐席排名
export const groupSeatsApi = (params) => {
  return post("/ssx/aiInspect/groupSeats", params);
};

//违规数据概览-负面案例类别分组
export const groupNegativeCaseTypeApi = (params) => {
  return post("/ssx/aiInspect/groupNegativeCaseType", params);
};

//违规数据概览-负面案例名称分组
export const groupNegativeCaseNameApi = (params) => {
  return post("/ssx/aiInspect/groupNegativeCaseName", params);
};

//违规数据概览-负面案例趋势图
export const trendChartApi = (params) => {
  return post("/ssx/aiInspect/trendChart", params);
};

//违规数据概览-区域汇总统计
export const areaSummaryApi = (params) => {
  return post("/ssx/aiInspect/areaSummary", params);
};

//区域汇总统计-下载
export const downloadAreaSummaryApi = (name, params) => {
  return downloadFile(
    name,
    "/ssx/aiInspect/downloadAreaSummary",
    params,
    "1万"
  );
};

//违规数据概览-坐席人员列表
export const listSeatsApi = (params) => {
  return post("/ssx/aiInspect/listSeats", params);
};

//违规数据概览-违规坐席下钻列表
export const seatsDetailListApi = (params) => {
  return post("/ssx/aiInspect/seatsDetailList", params);
};

//违规坐席下钻列表-下载
export const downloadSeatsDetailApi = (name, params) => {
  return downloadFile(
    name,
    "/ssx/aiInspect/downloadSeatsDetail",
    params,
    "1万"
  );
};

//违规数据概览-区域违规总量统计
export const groupAreaTotalApi = (params) => {
  return post("/ssx/aiInspect/groupAreaTotal", params);
};

//坐席违规情况-分页查询违规坐席列表
export const pageIllegalSeatsApi = (params) => {
  return post("/ssx/aiInspect/pageIllegalSeats", params);
};

//坐席违规情况-分页查询违规坐席列表-下载
export const downloadIllegalSeatsApi = (name, params) => {
  return downloadFile(
    name,
    "/ssx/aiInspect/downloadIllegalSeats",
    params,
    "1万"
  );
};

//坐席违规情况-服务忌语词云
export const getServiceTaboosApi = (params) => {
  return post("/ssx/aiInspect/getIllegalWords", params);
};

//数据概览-区域按月统计当期及上期诉求量违规量
export const groupAreaByMonthApi = (params) => {
  return post("/ssx/aiInspect/groupAreaByMonth", params);
};

//区域排名下载
export const downloadAreaApi = (name, params) => {
  return downloadFile(name, "/ssx/aiInspect/downloadGroupArea", params, "1万");
};

//坐席排名
export const downloadSeatsApi = (name, params) => {
  return downloadFile(name, "/ssx/aiInspect/downloadGroupSeats", params, "1万");
};

export const getNegativeCaseBasisApi = (params) => {
  return post("/ssx/aiInspect/getNegativeCaseBasis", params);
};
