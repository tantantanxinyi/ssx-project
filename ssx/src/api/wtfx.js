import { get, post, downloadFile, myPostWithCancle } from "@/utils/request";
import { useLogin } from "@/utils";

//地域标签树
export const getAreaTree = () => {
  if (useLogin()) {
    return get("/uap/getPermissionAreaTree");
  } else {
    return getAllAreaTree();
  }
};

export const getAllAreaTree = () => {
  return get("/ssx/open/label/areaTree", {});
};

//热点捕捉模块：标签体系
export const getTags = () => {
  return get("/ssx/open/label/tree", {});
};

//热点捕捉模块：标签体系
export const getTags2 = () => {
  return get("/ssx/open/label/tree", {
    retainIndustrySmall: true
  });
};

//获取应用相关跳转地址
export const getAppUrls = () => {
  return get("/ssx/open/getAppUrls", {});
};

//分页查询ES问题 不可以取消  捕捉 有对比 需要同时请求两次
export const pageData = (params) => {
  return post("/ssx/hotDemand/fycxnew", params);
};

export const newPageData = (params) => {
  return post("/ssx/hotDemand/getHotDetection", params);
};

export const pageHotQuestion = (params) => {
  return post("/ssx/hotDemand/pageHotQuestion", params);
};

//可以取消 用于融合分析
export const pageData2 = (params) => {
  return myPostWithCancle("/ssx/hotDemand/fycxnew", params);
};

//详情查看
export const detail = (hotId) => {
  return get("/ssx/hotDemand/detail", { hotId: hotId });
};

//聚类工单top20
export const top20Jlgd = (params) => {
  return post("/ssx/hotDemand/top20ClusterWorkOrder", params);
};

//堵点分析
// export const getBlockageList = (params) => {
//   return post("/ssx/hotDemand/listBlockagePoint", params);
// };

//原因分析
// export const getReasonList = (params) => {
//   return post("/ssx/hotDemand/listReason", params);
// };

// //维护知识
// export const maintainKnowledge = (params) => {
//   return post("/ssx/hotDemand/zswhjl", params);
// };

//聚类工单下载
export const downloadJlgd = (params) => {
  downloadFile(
    "聚类工单数据",
    "/ssx/hotDemand/downloadTop20ClusterWorkOrder",
    params,
    "1万"
  );
};

export const demandsClustering = (params, zbuuid) => {
  return post(`/ssx/demandCluster/demandsClustering?zbuuid=${zbuuid}`, params);
};

export const downloadDemandsClustering = (params) => {
  downloadFile(
    "聚类结果",
    "/ssx/demandCluster/downloadDemandsClustering",
    params,
    "1万"
  );
};

export const downloadRawDemands = (params) => {
  downloadFile("聚类列表", "/ssx/rhfx/downloadRawDemands", params, "1万");
};

//根据选择的地域，获取地域分布 统计级别
export const getRegionGroupType = (name) => {
  if (!name || name == "全国" || name == "中国") {
    return "按省";
  }
  let suffix = name.slice(-1);
  if (suffix == "省" || name == "自治区") {
    return "按市";
  }
  if (suffix == "市") {
    return "按区";
  }
  return "按区";
};

export const dateTrendsSolve = (params) => {
  return post("/ssx/hotDemand/dateTrendsSolve", params);
};

export const getDateTrendsUnSolve = (params) => {
  return post("/ssx/hotDemand/dateTrendsUnSolve", params);
};

//诉求量按地域分组，取数量和占比
export const wtfxSqlDy = (params) => {
  return bqtpReport("REGION", params);
};

//问题分析-标签图谱-分组
const bqtpReport = (type, params) => {
  return post("/ssx/hotDemand/report?type=" + type, params);
};

//问题分析-诉求量趋势图
export const wtfxSql = (params) => {
  return bqtpReport("DATE", params);
};
//标签图谱-行业
export const bqtpHy = (params) => {
  return bqtpReport("INDUSTRY", params);
};
//标签图谱-业务事项
export const bqtpYwsx = (params) => {
  return bqtpReport("BUSINESSITEM", params);
};
//标签图谱-业务场景
export const bqtpYwcj = (params) => {
  return bqtpReport("BUSINESSSCEN", params);
};
//标签图谱-税费种类
export const bqtpSfzl = (params) => {
  return bqtpReport("TAXCATEGORIES", params);
};
//标签图谱-政策举措
export const bqtpZcjc = (params) => {
  return bqtpReport("MEASURE", params);
};
//标签图谱-政策专题
export const bqtpZczt = (params) => {
  return bqtpReport("TOPIC", params);
};
//标签图谱-诉求人员身份
export const bqtpSflx = (params) => {
  return bqtpReport("PERSON", params);
};
//标签图谱-市场主体类型（课征主体）
export const bqtpZtlx = (params) => {
  return bqtpReport("MARKET", params);
};
//标签图谱-企业划型
export const bqtpQyhx = (params) => {
  return bqtpReport("COMPANY", params);
};
//标签图谱-信用等级
export const bqtpXydj = (params) => {
  return bqtpReport("CREDIT", params);
};
//标签图谱-办税阶段
export const bqtpBsjd = (params) => {
  return bqtpReport("STAGE", params);
};
//标签图谱-涉税专业服务机构类型
export const bqtpJglx = (params) => {
  return bqtpReport("ORG", params);
};
//诉求强度
export const wtfxSqqd = (params) => {
  return bqtpReport("INTENSITY", params);
};

//热点捕捉-分页查询-下载
export const downloadPageListApi = (name, params) => {
  return downloadFile(name, "/ssx/hotDemand/downloadPageList", params, "1万");
};

export const saveClusterLog = (params) => {
  return post("/ssx/demandCluster/saveClusterLog", params);
};

export const getClusterList = (zbuuid) => {
  return get(`/ssx/demandCluster/getClusterList?zbuuid=${zbuuid}`);
};

//热点捕捉-生成报告-诉求总量
export const getHotDemandTotalApi = (params, options) => {
  return myPostWithCancle("/ssx/hotDemand/getHotDemandTotal", params, options);
};

//热点捕捉-生成报告-获取当前区域的top5下级区域的top5热点问题
export const getHotDetectionTop5Api = (params) => {
  return myPostWithCancle("/ssx/hotDemand/getHotDetectionTop5", params);
};
