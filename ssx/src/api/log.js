import { post } from "@/utils/request";

export const saveLogApi = (data) => {
  return post("/ssx/userAnalysis/saveOperTrack", {
    code: data
  });
};

export const statSumApi = (params) => {
  return post("/ssx/userAnalysis/statSum", params);
};

export const statByTimeApi = (params) => {
  return post("/ssx/userAnalysis/statByTime", params);
};

export const statByAreaApi = (params) => {
  return post("/ssx/userAnalysis/statByArea", params);
};

export const statByModuleApi = (params) => {
  return post("/ssx/userAnalysis/statByModule", params);
};
