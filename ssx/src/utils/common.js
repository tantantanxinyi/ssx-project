// //排序方式：默认倒叙
// export const sortTypeDesc = "desc";

import {
  //getArea,
  isAreaLabel,
  getChannelLabel,
  flattenTree,
  formatFullArea,
  labelMapToArray,
  getAreaByLabel
} from "@/utils/labels";
import { useLogin } from "@/utils";
import store from "@/store";
// //排序字段
// const sortGld = { name: "关联度", key: "score" };
// export const sortSql = { name: "诉求量", key: "sql" };
// const sortJjl = { name: "解决率", key: "jjl" };
// const sortBhl = { name: "变化率", key: "bhl" };
// export const sortGdkssj = { name: "时间", key: "gdkssj" };

// export const sortList = [sortSql, sortBhl, sortJjl];
// export const wtfxSorts = [sortGld, sortSql, sortBhl, sortJjl];
// export const ddfxSorts = [sortSql, sortBhl];
// export const tfsjSorts = [sortGdkssj, sortSql, sortBhl, sortJjl];
// export const yjjySorts = [sortSql, sortBhl, sortJjl];
// export const jljySorts = [sortGdkssj];

//诉求来源渠道
export const sourceChannelList = [
  {
    id: "",
    name: "诉求来源渠道"
  },
  {
    id: 1701,
    name: "12366热线"
  },
  {
    id: 1702,
    name: "征纳互动"
  }
];

/**打标签类型 对应事项code Map */
export const codeMap = new Map([
  ["dy", "1"], //地域
  ["sqrsf", "2"], //诉求人身份
  ["hy", "10"], //行业大类
  ["swzl", "18"], //税务种类
  ["ywsx", "19"], //业务事项
  ["ywcj", "20"], //业务场景
  ["sfzcjc", "22"], //政策
  ["sfzczt", "23"] //税费政策专题
]);

//标签code：来源渠道
export const codeDemandSourceChannel = "demand_source_channel";
//是否关闭右上角来源渠道过滤逻辑的标志
//export const dscFlag = "dscFilterClose";

//聚类意见建议标签code
//业务事项
//export const label_business_item_second = "business_item_second";
//意见分类
//export const label_suggested_classification = "suggested_classification";
//意见公共标题
export const label_common_title = "common_title";
// 办理状态
export const blztCode = "solution_evaluation";
// 业务事项
export const ywsxCode = "business_item_second";
// 意见分类
export const yjflCode = "suggested_classification";
// 部门条线
export const bmtxCode = "department_lines";

//投诉分析
// 业务来源
export const ywlyCode = "complaint_source_channel";
// 所属部门
export const ssbmCode = "department";
// 问题类型
export const wtlxCode = "issue_type";
// 涉税业务
export const ssywCode = "tax_business";
// 满意度
export const mydCode = "satisfaction_rating";
// 归类原因
export const glyyCode = "tax_business_classification_reason";

// 诉求人身份类型
export const demandPersonnelIdentity = "demand_personnel_identity";

// 税费政策举措
export const taxPolicyMeasureSecond = "tax_policy_measure_second";

// 企业划型
//export const enterprise_type = "enterprise_type";

// 纳税信用
//export const tax_credit_rating = "tax_credit_rating";
// 行业
//export const industry_category_name = "industry_category_name";
// 解决情况
//export const solution_evaluation = "solution_evaluation";

// 诉求提及办税渠道
export const demandChannel = "demand_channel";
// 税费种
//export const tax_type_second = "tax_type_second";
// 业务事项
//export const business_item_first = "business_item_first";
// 办税阶段
//export const tax_processing_stage = "tax_processing_stage";
// 税费政策举措
//export const tax_policy_measures = "tax_policy_measures";

// 登记注册类型
//export const registration_type = "registration_type";

export const telCode = "phone_number";

export const wtlyCode = "question_source";

export const bjCode = "solution_evaluation";

// 暂存报告类型：融合分析
export const reportTypeRhfx = "1";
// 暂存报告类型：政策解读-热点诉求
export const reportTypeZcjd = "2";
// 暂存报告类型：智能质检报告
export const reportTypeZnzj = "3";

// 暂存报告类型：冲突分析
export const reportTypeCtfx = "4";

//地域标签缺省值
// export const area_default = {
//   code: "country",
//   id: "100000",
//   value: "全国"
// };

//所有标签组合
export const labelsList = [
  {
    code: "demand_personnel_identity",
    desc: "诉求人身份"
  },
  {
    code: "levy_subject_registration_type",
    desc: "课征主体登记类型"
  },
  {
    code: "registration_type",
    desc: "登记注册类型"
  },
  {
    code: "industry_small_category_name",
    desc: "行业小类"
  },
  {
    code: "enterprise_cut_type",
    desc: "企业划型"
  },
  {
    code: "value_added_taxpayer_type",
    desc: "增值税纳税人类型"
  },
  {
    code: "business_item_third",
    desc: "业务事项"
  },
  {
    code: "business_scenario_second",
    desc: "业务场景"
  },
  {
    code: "tax_type_second",
    desc: "税费种类"
  },
  {
    code: "demand_channel",
    desc: "办税渠道"
  },
  {
    code: "department_lines",
    desc: "部门条线"
  },
  {
    code: "tax_credit_rating",
    desc: "纳税信用"
  },
  {
    code: "tax_processing_stage",
    desc: "办税阶段"
  },
  {
    code: "tax_professional_service_organization_type",
    desc: "涉税专业服务机构类型"
  },
  {
    code: "taxpayer_status",
    desc: "纳税人状态"
  },
  {
    code: "involved_industry",
    desc: "诉及行业"
  },
  {
    code: "small_micro_enterprise",
    desc: "是否小型微利企业"
  },
  {
    code: "is_proxy",
    desc: "是否疑似代理"
  },
  {
    code: "demand_type",
    desc: "诉求类型"
  },
  {
    code: "solution_evaluation",
    desc: "解决情况"
  },
  {
    code: "tax_policy_measure_second",
    desc: "政策举措"
  },
  {
    code: "tax_policy_topic_second",
    desc: "政策专题"
  }
];

export const getParentInfo = (item) => {
  let tree = [];
  if (useLogin()) {
    tree = store.state.areaTree.allAreaData;
  } else {
    tree = store.state.areaTree.data;
  }
  if (!tree.length) {
    return;
  }
  if (item.code === "province") {
    return {
      name: item.value,
      code: item.id.toString(),
      key: item.code
    };
  }
  if (item.code === "country") {
    return {
      name: "",
      code: item.id.toString(),
      key: item.code
    };
  }
  const findParent = (node, targetId) => {
    if (!node.children) {
      return;
    }
    const directChild = node.children.find((child) => child.id === targetId);
    if (directChild) {
      return node;
    }
    for (const child of node.children) {
      const parent = findParent(child, targetId);
      if (parent) {
        return parent;
      }
    }
    return null;
  };
  let parent = findParent(tree[0], item.id);
  while (parent && parent.code !== "province") {
    parent = findParent(tree[0], parent.id);
  }
  return {
    name: parent?.value || "",
    code: parent?.id.toString() || "",
    key: parent?.code || ""
  };
};

export const getParentArea = (item) => {
  let tree = [];
  if (useLogin()) {
    tree = store.state.areaTree.allAreaData;
  } else {
    tree = store.state.areaTree.data;
  }
  if (!tree.length) {
    return;
  }
  if (item.code === "country") {
    return item.value;
  }
  const findNode = (nodes, targetId) => {
    for (const node of nodes) {
      if (node.id.toString() === targetId) {
        return node;
      }
      if (node.children?.length) {
        const result = findNode(node.children, targetId, node);
        if (result) return result;
      }
    }
    return null;
  };
  const result = findNode(tree, item.id.toString(), null);
  if (result) {
    return result.children?.length ? result.value : result.pvalue;
  }
};

export const getFullAreaArray = (node) => {
  let tree = [];
  if (useLogin()) {
    tree = store.state.areaTree.allAreaData;
  } else {
    tree = store.state.areaTree.data;
  }
  if (!tree.length) {
    return;
  }
  const flattenTreeData = flattenTree(tree);
  let fullArea = formatFullArea(node, flattenTreeData);
  return fullArea;
};

export const getAreaAllDefault = (area) => {
  const fullAreaArray = getFullAreaArray([area]);
  return labelMapToArray(fullAreaArray.length ? fullAreaArray[0] : {});
};

//包含上级，直至省
export const area_all_default = () => {
  const fullAreaArray = getFullAreaArray([area_default()]);
  return labelMapToArray(fullAreaArray.length ? fullAreaArray[0] : {});
};

export const area_default = (useAnhui = true) => {
  const anhui = {
    code: "province",
    id: 340000,
    value: "安徽省"
  };
  if (!useLogin()) {
    if (!useAnhui) {
      return {
        code: "country",
        id: 100000,
        value: "全国"
      };
    } else {
      return anhui;
    }
  } else {
    if (store.state.areaTree.data && store.state.areaTree.data.length) {
      let { code, id, value } = store.state.areaTree.data[0];
      if (id === 100000 && useAnhui) {
        return anhui;
      } else {
        return {
          code,
          id,
          value
        };
      }
    } else {
      if (!useAnhui) {
        return {
          code: "country",
          id: 100000,
          value: "全国"
        };
      } else {
        return anhui;
      }
    }
  }
};

export const area_parent_default = () => {
  if (!useLogin()) {
    return {
      code: "100000",
      name: "",
      key: "country"
    };
  } else {
    if (
      store.state.areaTree.allAreaData &&
      store.state.areaTree.allAreaData.length
    ) {
      return getParentInfo(area_default());
    } else {
      return {
        code: "100000",
        name: "",
        key: "country"
      };
    }
  }
};

//地域标签code
export const area_code = {
  country: "country",
  province: "province",
  city: "city",
  county: "county"
};

export const largeModelOptions = [
  {
    label: "星火spark",
    value: 0
  },
  {
    label: "DeepSeek",
    value: 1
  }
];

export const chartSelectOptionsMap = {
  sql: {
    name: "诉求量",
    list: [
      {
        name: "诉求总量",
        value: "sqzl"
      },
      {
        name: "趋势变化",
        value: "xqlqs"
      },
      {
        name: "地域分布情况",
        value: "dyfbqk"
      }
    ]
  },
  sqr: {
    name: "诉求人",
    list: [
      {
        name: "诉求人总量",
        value: "sqrzl"
      },
      {
        name: "诉求人身份类型",
        value: "sqrsflx"
      },
      {
        name: "所在市场主体类型",
        value: "szscztlx"
      },
      {
        name: "企业划型",
        value: "qyhx"
      },
      {
        name: "行业分布",
        value: "hyfb"
      },
      {
        name: "纳税信用",
        value: "nsxy"
      }
    ]
  },
  sqfw: {
    name: "诉求类型",
    list: [
      {
        name: "税费种类",
        value: "sfzl"
      },
      {
        name: "办税阶段",
        value: "bsjd"
      },
      {
        name: "办税渠道",
        value: "bsqd"
      },
      {
        name: "业务事项",
        value: "ywsx"
      },
      {
        name: "政策举措",
        value: "zcjc"
      },
      {
        name: "解决情况",
        value: "jjqk"
      }
    ]
  }
};

export const suggestionTypes = [
  "政策业务类",
  "系统技术类",
  "征管流程类",
  "税费服务类",
  "其他类"
];

export const suggestionColorMap = {
  政策业务类: "#3374EB",
  系统技术类: "#00BBDA",
  征管流程类: "#00B528",
  税费服务类: "#FF7D01",
  其他类: "#F7413D"
};

export const complainTypes = [
  "服务言行",
  "服务质效",
  "其他侵害权益",
  "一般违法",
  "轻微举报"
];
export const complainColorMap = {
  服务言行: "#3374EB",
  服务质效: "#00BBDA",
  其他侵害权益: "#8271FF",
  一般违法: "#F7413D",
  轻微举报: "#FF7D01"
};

export const colors = [
  {
    backgroundColor: "#3374EB",
    color: "#fff"
  },
  {
    backgroundColor: "#E5CCFF"
  },
  {
    backgroundColor: "#CCE5FF"
  },
  {
    backgroundColor: "#CCCCFF"
  },
  {
    backgroundColor: "#FFE6CC"
  }
];
