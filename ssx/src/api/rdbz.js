import { get, post } from "@/utils/request";

export function historys(businesstype) {
  return get("/ssx/tempReport/getSearchList?businesstype=" + businesstype, {});
}

export function historySave(businesstype, message) {
  return post("/ssx/tempReport/saveHistory", {
    businesstype,
    message
  });
}

export function checkReportLimit() {
  return post("/ssx/tempReport/checkReportLimit");
}

export function ssjlHistorys(businesstype) {
  return get("/ssx/tempReport/getReportList?businesstype=" + businesstype, {});
}

export const saveCluster = (params) => {
  return post(`/ssx/tempReport/saveDraft`, params);
};
