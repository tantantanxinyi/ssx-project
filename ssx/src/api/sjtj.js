import { myPostWithCancle } from "@/utils/request";

//税费种类TOP5
export const getSfzlList = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioSfzl", params);
};
//诉求人身份类型
export const getSflxList = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioSflx", params);
};
//办税阶段
export const getBsjdList = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioBsjd", params);
};
//所在市场主体类型（登记注册类型）
export const getSzscztlxList = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioDjzclx", params);
};
//办税渠道
export const getBsqdList = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioBsqd", params);
};
//企业划型
export const getQyhxList = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioQyhx", params);
};
//业务事项
export const getYwsxList = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioYwsx", params);
};
//行业分布TOP5
export const getHyList = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioHy", params);
};
//纳税信用
export const getNsxyList = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioNsxy", params);
};
//政策举措
export const getZcjcList = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioZcjc", params);
};
//解决情况
export const getJjqkList = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioJjqk", params);
};
//诉求量总数及环比
export const getSqlAndHb = (params, options) => {
  return myPostWithCancle("/ssx/overview/getDataAllNumber", params, options);
};

//诉求人总数及环比
export const getSqrsAndHb = (params) => {
  return myPostWithCancle("/ssx/overview/getDataNumberOfPeople", params);
};
//融合分析：诉求量趋势图
export const getSqybqx = (params) => {
  return myPostWithCancle("/ssx/overview/getSqybqx", params);
};
//诉求量地域分布：用在地图
export const getRatioDy = (params) => {
  return myPostWithCancle("/ssx/overview/getRatioDy", params);
};
