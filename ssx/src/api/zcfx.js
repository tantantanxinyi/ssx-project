import {
  post,
  myPost,
  get,
  downloadFileOrPreview,
  downloadFile,
  myPostWithCancle
} from "@/utils/request";
//政策分析 列表查询-按文件
export const searchAwj = (params) => {
  return myPostWithCancle("/ssx/policyAnalysis/searchAwj", params);
};

//政策分析 列表查询-按政策举措
export const searchAjc = (params) => {
  return myPost("/ssx/policyAnalysis/searchAjc", params);
};

/**诉求分析 标签图谱 */
export const getLabelAtlas = (params) => {
  return myPost("/ssx/policyAnalysis/labelAtlas", params);
};

/**诉求分析基础信息 */
export const getInformation = (params) => {
  return myPost("/ssx/policyAnalysis/information", params);
};

/**诉求分析热点问题 */
export const getQuestions = (params) => {
  return myPost("/ssx/policyAnalysis/questions ", params);
};

/**趋势图/地图 */
export const trendCharts = (params) => {
  return myPost("/ssx/policyAnalysis/trendCharts", params);
};

/** 政策解读（按税种）-关系图谱 */
export const getTaxFileAtlasApi = (zsxm) => {
  return post("/ssx/policyAnalysis/getTaxFileAtlas", { text: zsxm });
};

/** 政策解读（按税种）-思维导图 */
export const getTaxFileMindMapApi = (fileName) => {
  return post("/ssx/policyAnalysis/getTaxFileMindMap", { text: fileName });
};

/** 政策解读（按税种）-文件热度列表 */
export const getTaxFileListApi = (params) => {
  return myPost("/ssx/policyAnalysis/pageTaxFile", params);
};

/** 政策解读（按税种）-文件关联关系 */
export const getTaxFileRelListApi = (fileName) => {
  return post("/ssx/policyAnalysis/getTaxFileRelList", { text: fileName });
};

/** 政策解读（按税种）-热点问题top10 */
export const top10HotQuestionApi = (params) => {
  return myPost("/ssx/policyAnalysis/top10HotQuestion", params);
};

/** 政策解读（按税种）-单个文件查询 */
export const getOneTaxFileApi = (fileName) => {
  return post("/ssx/policyAnalysis/getOneTaxFile", { text: fileName });
};

/** 政策解读（按税种）-热点问题答案及依据 */
export const tcsrInteractionApi = (text) => {
  return post("/ssx/policyAnalysis/tcsrInteraction", { text: text });
};

/** 政策解读（按税种）-文件溯源 */
export const previewPdfByDocIdApi = async (title, docId) => {
  return await downloadFileOrPreview(
    title,
    `/ssx/policyAnalysis/previewPdfByDocId?docId=${docId}`,
    {}
  );
};

/** 政策解读（按税种）-冲突分析-数据总览 */
export const countConflictTotalApi = (params) => {
  return myPost("/ssx/policyAnalysis/countConflictTotal", params);
};

/** 政策解读（按税种）-冲突分析-冲突类型分组 */
export const groupConflictTypeApi = (params) => {
  return myPost("/ssx/policyAnalysis/groupConflictType", params);
};

/** 政策解读（按税种）-冲突分析-关联政策top5 */
export const relatedPolicyTop5Api = (params) => {
  return myPost("/ssx/policyAnalysis/relatedPolicyTop5", params);
};

/** 政策解读（按税种）-冲突分析-分页查询冲突排行列表 */
export const pageConflictApi = (params) => {
  return myPost("/ssx/policyAnalysis/pageConflict", params);
};

/** 政策解读（按税种）-冲突分析-分页查询相关诉求列表 */
export const pageRelatedDemandApi = (params) => {
  return myPost("/ssx/policyAnalysis/pageRelatedDemand", params);
};

/** 诉求分析-诉求量下钻-举措列表查询 */
export const getMeasureListApi = () => {
  return get("/ssx/policyAnalysis/getMeasureList", {});
};

/** 诉求分析-诉求量下钻-关联诉求分页查询 */
export const pageMeasureDemandApi = (params) => {
  return myPost("/ssx/policyAnalysis/pageMeasureDemand", params);
};

/** 诉求分析-诉求量下钻-关联诉求列表下载 */
export const downloadMeasureDemandApi = (name, params) => {
  return downloadFile(
    name,
    "/ssx/policyAnalysis/downloadMeasureDemand",
    params,
    "1万"
  );
};

/** 诉求分析-诉求量下钻-举措标注列表查询 */
export const listMeasureReviewApi = (type, requestId) => {
  return get(
    `/ssx/policyAnalysis/listMeasureReview?requestId=${requestId}&type=${type}`
  );
};

/** 诉求分析-诉求量下钻-举措标注审核 */
export const reviewMeasureApi = (type, params) => {
  return post("/ssx/policyAnalysis/reviewMeasure?type=" + type, params);
};

/** 诉求分析-按举措-相关政策文件 */
export const getMeasureFilesApi = (params) => {
  return post("/ssx/policyAnalysis/getMeasureFiles", params);
};
