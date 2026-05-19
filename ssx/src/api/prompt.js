import { post } from "@/utils/request";
import { getAreaByLabel, getChannelLabel } from "@/utils/labels";

const getFullAreaByLabel = (labels) => {
  if (labels?.length) {
    return getAreaByLabel(labels);
  }
  return "";
};

//动态渲染prompt
const renderTemplateApi = (templateCode, params) => {
  return post(
    `/ssx/prompt/renderTemplate?templateCode=${templateCode}`,
    params
  );
};

const generatePrompt = async (templateCode, params) => {
  const promptData = await renderTemplateApi(templateCode, params);
  return promptData.data;
};

//政策分析-按税种-文件比对prompt
export const getPromptTaxFileCompare = (file1, file2) => {
  const inparams = { file1: file1, file2: file2 };
  return generatePrompt("ZCZT_WJBD", inparams);
};

//政策分析-按税种-热点诉求-推送策略-文件总结prompt
//未诉先办-推送策略-文件总结prompt
export const getPromptTaxFileSummary = (fileName, fileContent) => {
  const inparams = { fileName: fileName, fileContent: fileContent };
  return generatePrompt("ZCZT_WJZJ", inparams);
};

//政策分析-按税种-文件比对总结prompt
export const getPromptTaxFileCompareSummary = (file1, file2) => {
  const inparams = { file1: file1, file2: file2 };
  return generatePrompt("ZCZT_WJBDZJ", inparams);
};

//政策分析-按税种-热点诉求-文件分析prompt
export const getPromptHotAnalysis = (fileName, policyList) => {
  const inparams = { fileName: fileName, policyList: policyList };
  return generatePrompt("ZCZT_WJFX", inparams);
};

//政策分析-按税种-税费争议prompt
export const getPromptConlict = (
  name,
  conflictType,
  inferProcess,
  relatedDemand
) => {
  const inparams = {
    relatedDemand: relatedDemand,
    conflictType: conflictType,
    inferProcess: inferProcess,
    question: name
  };
  return generatePrompt("ZCZT_SFZY", inparams);
};

//融合分析-分析提纲prompt
export const getPromptTemplate2 = (question) => {
  const inparams = { question: question };
  return generatePrompt("RHFX_FXTG", inparams);
};

//融合分析报告prompt
export const getPromptIntelligentAnalysisNew = ({
  baseInfo,
  chartData,
  dxalsData,
  questionsData,
  suggestionsData
}) => {
  const { sql, sqr, sqfw } = chartData;
  const { dyfbqk, xqlqs, sqzl } = sql;
  const { sqrzl, sqrsflx, szscztlx, qyhx, hyfb, nsxy } = sqr;
  const { sfzl, bsjd, bsqd, ywsx, zcjc, jjqk } = sqfw;

  const inparams = {};
  inparams.outline = baseInfo.value2; //分析提纲
  inparams.question = baseInfo.value1; //分析主题
  inparams.timeRange = baseInfo.timeRange; //时间范围
  inparams.areaRange = baseInfo.areaRange; //地域范围
  inparams.demandTotal = sqzl; //诉求总量
  if (xqlqs && xqlqs[0].data?.length) {
    inparams.trends = xqlqs[0].data; //趋势变化
  }
  inparams.areaGroups = dyfbqk; //地域分布情况
  inparams.demandPersonTotal = sqrzl; //诉求人总量
  inparams.identityTypeGroups = sqrsflx; //诉求人身份类型
  inparams.registrationTypeGroups = szscztlx; //所在市场主体
  inparams.enterpriseCutTypeGroups = qyhx; //企业划型
  inparams.industryGroups = hyfb; //行业分布
  inparams.taxCreditGroups = nsxy; //纳税信用
  inparams.taxTypeGroups = sfzl; //税费种类
  inparams.taxStageGroups = bsjd; //办税阶段
  inparams.taxChannelGroups = bsqd; //办税渠道
  inparams.businessItemGroups = ywsx; //业务事项
  inparams.policyMeasureGroups = zcjc; //政策举措
  inparams.resolveSituationGroups = jjqk; //解决情况
  inparams.hotDemands = questionsData; //关联热点问题top20
  inparams.typicalCases = dxalsData; //典型案例
  inparams.suggestions = suggestionsData; //意见建议
  return generatePrompt("RHFX", inparams);
};

//投诉举报prompt
export const getPromptComplain = (datas) => {
  const {
    params,
    overviewData,
    trendData,
    businessData,
    listData,
    areaData,
    topData,
    previewData,
    taxBusinessData
  } = datas;
  const inparams = {};
  inparams.timeRange = `${params.startTime}至${params.endTime}`; //时间范围
  inparams.areaRange = getFullAreaByLabel(params.labels); //地域范围
  inparams.complaintTypeGroups = previewData; //投诉分类
  inparams.taxBusinessGroups = taxBusinessData; //涉税业务
  inparams.overviewData = overviewData; //数据概览
  inparams.trends = trendData; //投诉趋势
  inparams.sourceChannelGroups = businessData; //业务来源
  inparams.topEvents = topData; //高频事件
  inparams.areaGroups = areaData; //地域排名数据
  inparams.complaints = listData; //投诉举报原始工单内容
  return generatePrompt("TSJB", inparams);
};

//从labels中获取查询条件数组
const getValuesByLabel = (labels, code) => {
  const lb = labels.filter((item) => {
    return item.code === code;
  });
  return lb.map((item) => item.value);
};

//意见建议prompt
export const getSuggestionPrompt = (data) => {
  let conditions = {};
  let keyMap = {
    question_source: "问题来源",
    department_lines: "部门条线",
    business_item_second: "业务事项",
    demand_personnel_identity: "诉求人身份",
    suggested_classification: "意见分类",
    demand_channel: "诉求提及办税渠道",
    solution_evaluation: "是否办结",
    phone_number: "是否有联系方式"
  };
  if (data.labels.length) {
    for (let key in keyMap) {
      let res = getValuesByLabel(data.labels, key);
      if (res && res.length) {
        conditions[keyMap[key]] = res;
      }
    }
  }
  const inparams = {};
  inparams.conditionInfo = conditions; //选中查询条件
  inparams.timeRange = `${data.startTime}至${data.endTime}`; //时间范围
  inparams.areaRange = getFullAreaByLabel(data.labels); //地域范围
  inparams.aggregations = data.jhData; //意见建议聚合后内容
  inparams.overviewData = data.overviewData; //数据概览
  inparams.trends = data.trendData; //意见趋势
  inparams.questionSourceGroups = data.sourceData; //意见来源
  inparams.suggestions = data.wjhData; //意见建议原始工单内容
  inparams.top10 = data.dataTop10; //意见top10
  inparams.areaGroups = data.areaTop5; //地域排名数据
  return generatePrompt("YJJY", inparams);
};

//堵点分析-数据概览-分析小结prompt
export const getBlockageDataPrompt = ({ areaData, params, trendData }) => {
  const inparams = {};
  inparams.timeRange = `${params.startTime}至${params.endTime}`; //时间范围
  inparams.areaRange = getFullAreaByLabel(params.labels); //地域范围
  inparams.trends = trendData; //堵点诉求趋势
  inparams.areaGroups = areaData; //区域分组统计
  return generatePrompt("DDFX_SJGL_FXXJ", inparams);
};

//堵点分析详情报告prompt
export const getBlockDetailPrompt = ({
  ddzsl = 0,
  ddsql,
  ddsqhs,
  opinionData,
  subTitle,
  title,
  copeSuggestion,
  appealType = [],
  businessItem = [],
  handleTaxStage = [],
  sqlqsData = [],
  areaData = [],
  startTime,
  endTime,
  area
}) => {
  let zb = "0%";
  if (Number(ddzsl) !== 0) {
    const percentage = (Number(ddsql) / Number(ddzsl)) * 100;
    zb = percentage.toFixed(4) + "%";
  }

  const inparams = {};
  inparams.timeRange = `${startTime}至${endTime}`; //时间范围
  inparams.areaRange = getFullAreaByLabel(area); //地域范围
  inparams.demandTotal = ddzsl; //总诉求量
  inparams.blockTotal = ddsql; //堵点诉求量
  inparams.blockPersonTotal = ddsqhs; //堵点诉求户数
  inparams.blockRatio = zb; //堵点诉求量占总诉求量的具体占比
  inparams.trends = sqlqsData; //堵点趋势
  inparams.areaGroups = areaData; //TOP3地域分布
  inparams.appealTypeGroups = appealType; //TOP5诉求类型
  inparams.businessItemGroups = businessItem; //TOP5业务事项
  inparams.taxStageGroups = handleTaxStage; //办税阶段
  inparams.mainTitle = title; //堵点主标题
  inparams.subTitle = subTitle; //堵点副标题
  inparams.copeSuggestion = copeSuggestion; //应对建议
  inparams.opinions = opinionData; //纳税人缴费人意见建议
  return generatePrompt("DDFX_MX", inparams);
};

//异动事件-数据概览-分析小结prompt
export const getEmergencyDataPrompt = ({ areaData, params, trendData }) => {
  const inparams = {};
  inparams.areaRange = getFullAreaByLabel(params.labels); //地域范围
  inparams.timeRange = `${params.startTime}至${params.endTime}`; //时间范围
  inparams.trends = trendData; //异动诉求趋势
  inparams.areaGroups = areaData; //区域分组统计
  return generatePrompt("YDSJ_SJGL_FXXJ", inparams);
};

//异动事件详情报告prompt
export const getEmergencyDetailPrompt = (
  { startTime, endTime, event, allArea, timeList, trendData },
  groupArea,
  groupAreaSolve
) => {
  const channelLabel = getChannelLabel();
  let sqzl = 0;
  trendData.map((item) => {
    sqzl += Number(item.count || 0);
  });

  const inparams = {};
  inparams.timeRange = `${startTime}至${endTime}`; //时间范围
  inparams.areaRange = getFullAreaByLabel(allArea); //地域范围
  inparams.channelRange = channelLabel ? channelLabel.value : ""; //渠道选择
  inparams.overviewData = event.dataOverview; //数据概览
  inparams.event = event; //事件信息概述
  inparams.trends = trendData; //诉求量趋势图
  inparams.eventTotal = sqzl; //诉求总量
  inparams.areaGroups = groupArea; //影响地区诉求量及占比
  inparams.areaSolveGroups = groupAreaSolve; //影响地区解决率
  return generatePrompt("YDSJ_MX", inparams);
};

//热点捕捉报告prompt
export const getEntryQueryPrompt = (
  { chartData, areaTop5, hotQuestions },
  params,
  checkedLabels
) => {
  const getLabelTextByParentName = (parentName) => {
    return checkedLabels
      .filter((item) => item.parentNameList.includes(parentName))
      .map((item) => {
        return item.value;
      });
  };

  const joinItems = (keys) => {
    let result = {};
    keys.forEach((item) => {
      let labelText = getLabelTextByParentName(item);
      if (labelText.length) {
        result[item] = labelText;
      }
    });
    return result;
  };

  const sqrKeys = [
    "诉求人身份",
    "企业划型",
    "登记注册类型",
    "课征主体登记类型",
    "增值税纳税人类型",
    "涉税专业服务机构类型",
    "纳税信用等级",
    "纳税人状态",
    "行业",
    "涉及行业",
    "是否小型微利企业",
    "是否疑似代理"
  ];
  const sqrRes = joinItems(sqrKeys);

  const sqnrKeys = [
    "诉求类型",
    "解决情况",
    "诉求提及办税渠道",
    "税费种",
    "业务事项",
    "业务场景",
    "办税阶段",
    "税费政策举措",
    "税费政策专题",
    "部门条线",
    "办税渠道"
  ];
  const sqnrRes = joinItems(sqnrKeys);

  const inparams = {};
  inparams.question = params.subKey; //分析主题
  inparams.timeRange = `${params.startTime}至${params.endTime}`; //时间范围
  inparams.areaRange = getFullAreaByLabel(params.area); //地域范围
  inparams.demandPersonInfo = sqrRes; //诉求人信息（选中条件）
  inparams.demandContentInfo = sqnrRes; //诉求内容信息（选中条件）
  inparams.demandTotal = chartData?.sqzl?.countInt || 0; //诉求总量
  inparams.trends = chartData?.xqlqs[0]?.data; //趋势变化
  inparams.areaTop5 = areaTop5.slice(0, 5); //TOP5地域分布情况
  inparams.hetDemands = hotQuestions.slice(0, 5); //热点诉求TOP5
  return generatePrompt("RDBZ", inparams);
};

//热点诉求详情prompt
export const getProblemAnalysisTemplate = ({
  query,
  overview,
  jjCount,
  causes,
  hotArea,
  hotStrength,
  workOrder,
  labelClusteringMap,
  title
}) => {
  const inparams = {};
  inparams.timeRange = `${query.startTime}至${query.endTime}`; //时间范围
  inparams.demandTotal = overview[0].count; //诉求总量
  inparams.demandPersonTotal = overview[1].count; //诉求人数
  inparams.solveRatio = overview[2].count; //解决率
  inparams.trends = jjCount.sqlqs; //诉求量趋势
  inparams.trendsSolve = jjCount.yjj; //已解决诉求量
  inparams.trendsUnSolve = jjCount.wjj; //未解决诉求量
  inparams.areaTops = hotArea; //诉求量排名TOP5
  inparams.strengthTops = hotStrength; //诉求强度top5
  inparams.workOrderTops = workOrder; //TOP20聚类工单
  inparams.causes = causes; //热点诉求原因分析
  inparams.labelAtlas = labelClusteringMap; //标签图谱
  inparams.hotQuestion = title; //热点标题
  return generatePrompt("RDBZ_MX", inparams);
};

//智能质检prompt
export const getZnzjPrompt = (
  params,
  area,
  dataList,
  typeList,
  fwjyList,
  allbtjList,
  areaSortList
) => {
  let areas = "";
  if (area.length > 0) {
    Object.keys(area[0]).forEach((key) => {
      areas += area[0][key];
    });
  }
  const inparams = {};
  inparams.timeRange = `${params.startTime}至${params.endTime}`; //时间范围
  inparams.areaRange = areas; //地域范围
  inparams.areaGroups = areaSortList; //区域排名
  inparams.overviewData = dataList; //违规数据概览
  inparams.negativeCaseTypeGroups = typeList; //负面案例类别统计
  inparams.illegalWordsGroups = fwjyList; //坐席服务忌语统计
  inparams.negativeCases = allbtjList; //负面案例类别
  return generatePrompt("ZNZJ", inparams);
};

//实时聚类prompt
export const getClusteringPrompt = ({ specificDescription, data }) => {
  const inparams = {};
  inparams.question = specificDescription; //输入的分析主题
  const list = data.map(({ hotQuestion, rawDataList }) => {
    return { hotQuestion: hotQuestion, rawDataList: rawDataList.slice(0, 5) };
  });
  inparams.clusterDemands = list; //热点问题及其纳税人诉求
  return generatePrompt("SSJL", inparams);
};

//未诉先办-按政策：热门网页prompt
export const getAboutPolicyWebPages = (fileName, smallInfo, fileContent) => {
  const inparams = {};
  inparams.fileName = fileName; //政策文件名
  inparams.measure2List = smallInfo; //关联举措
  inparams.fileContent = fileContent; //政策文件内容
  return generatePrompt("WSXB_RMWY", inparams);
};

//未诉先办-按诉求：分析小结-诉求分析prompt
export const getHistoryPrompt1 = (total, data, hotQuestion) => {
  const inparams = {};
  inparams.hotQuestion = hotQuestion.replace(/\[.*\]/g, ""); //诉求问题
  inparams.demandTotal = total; //诉求总量
  inparams.trends = data.trendData; //诉求量趋势
  inparams.hotAreas = data.hotAreaData; //热点诉求区域分布
  inparams.tops = data.orderData; //TOP50聚类工单
  inparams.reasons = data.causeData; //原因分析
  return generatePrompt("WSXB_FXXJ_SQFX", inparams);
};

//未诉先办-按诉求：分析小结-诉求预判prompt
export const getHistoryPrompt2 = (data, hotQuestion, tiemRange) => {
  const inparams = {};
  inparams.hotQuestion = hotQuestion.replace(/\[.*\]/g, ""); //诉求问题
  return generatePrompt("WSXB_FXXJ_SQYP", inparams);
};

//未诉先办-按诉求：分析小结-时间预判prompt
export const getHistoryPrompt3 = (data, hotQuestion, tiemRange) => {
  const inparams = {};
  inparams.hotQuestion = hotQuestion.replace(/\[.*\]/g, ""); //诉求问题
  inparams.currentDate =
    new Date().toLocaleDateString().substring(0, 6).replace(/\//g, "年") + "月"; //当前年月
  return generatePrompt("WSXB_FXXJ_SJYP", inparams);
};
