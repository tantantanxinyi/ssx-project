import { cloneDeep } from "lodash";
import {
  codeMap,
  area_default,
  codeDemandSourceChannel,
  sourceChannelList,
  area_code
} from "@/utils/common";

import Cookies from "js-cookie";
export const flattenTree = (treeData, includeChildren = false) => {
  const result = [];

  const traverse = (node) => {
    if (node && typeof node === "object") {
      const { children, ...rest } = node; // 解构赋值，提取 children

      // 仅在 rest 中有有效属性时才推入结果
      if (Object.keys(rest).length > 0) {
        if (!includeChildren || !children || !children.length) {
          result.push(rest); // 将当前节点（不包括 children）添加到结果中
        } else {
          result.push(node);
        }
      }

      // 如果有子节点，递归遍历每个子节点
      if (Array.isArray(children) && children.length > 0) {
        children.forEach(traverse);
      }
    }
  };

  // 确保 treeData 是一个对象
  traverse(Array.isArray(treeData) ? { children: treeData } : treeData);
  return result;
};

//通过id集合获取选中树的节点  list为tree拉平后的数据
export const getSelectedTreeDataByIds = (ids, list) => {
  return list.filter((item) => {
    return ids.includes(item.id);
  });
};

const getParentNameList = (item, treeData) => {
  const res = [];
  const getItemById = (id) => {
    return treeData.find(
      (node) => node.id && node.id.toString() === id.toString()
    );
  };
  const setParentName = (currentItem) => {
    const pid = currentItem.pid;
    if (pid !== 0) {
      const parent = getItemById(pid);
      if (parent) {
        res.push(parent.value);
        setParentName(parent);
      }
    }
  };
  setParentName(item);
  return res.reverse();
};

//处理大模型打标签接口返回的数据
export const getTagLabels = (data) => {
  let res = [];
  if (!data || !data.length) {
    return res;
  }
  data.forEach(({ id, value, name }) => {
    if (value && value.length && id === null) {
      value.forEach((item) => {
        res.push({
          code: item.code,
          id: item.id,
          name: name,
          value: item.name,
          parentNameList: item.parentNameList
        });
      });
    }
  });
  return res;
};

//处理app-label-select返回值结构   加parentNameList
export const getLabelValuesIncludeParentNameList = (array, treeData) => {
  let res = [];
  array.forEach((item) => {
    let parentNameList = getParentNameList(item, treeData);
    res.push({
      //name: item.value,
      id: item.id,
      code: item.code,
      parentNameList: parentNameList,
      pid: item.pid,
      value: item.value
    });
  });
  return res;
};

const labelValuesToMap = (selected) => {
  const map = {};
  selected.forEach((item) => {
    let parentNameList = item.parentNameList;
    let type =
      parentNameList && parentNameList.length > 0 ? parentNameList[0] : "";
    if (type) {
      if (map[type]) {
        map[type].value += `，${item.value}`;
      } else {
        map[type] = { ...item };
      }
    }
  });
  return map;
};

//app-label-select的文本模式
export const getLabelsTextes = (selected) => {
  const map = labelValuesToMap(selected);
  let viewCheckedNodes = [];
  Object.values(map).forEach((item) => {
    if (item.parentNameList && item.parentNameList.length != 0) {
      viewCheckedNodes.push(item);
    }
  });
  return viewCheckedNodes;
};

//定制化捕捉列表接口需要 tag  选中节点 转成   ["办税人员&财务负责人", "个人所得税&增值税&社会保险费", "电子税务局（新）&数电票业务"]
export const getLabelTags = (selected) => {
  const map = labelValuesToMap(selected);
  let checkedNodes = [];
  Object.values(map).forEach((item) => {
    if (item.parentNameList && item.parentNameList.length != 0) {
      if (
        item.pid &&
        Array.from(codeMap.values()).includes(item.pid.toString())
      ) {
        checkedNodes.push(item.value.replace(/,/g, "&"));
      }
    }
  });
  return checkedNodes;
};

export const isAreaLabel = (label) => {
  return Object.values(area_code).includes(label?.code || "");
};

export const getArea = (labels = []) => {
  return (
    labels.find((item) => {
      return isAreaLabel(item);
    }) || area_default()
  );
};

export const labelsToIds = (labels, data) => {
  let list = flattenTree(data);
  let ids = labels.map((item) => {
    const { code, value } = item;
    let target = list.find((label) => {
      return label.code === code && label.value === value;
    });
    return target?.id || "";
  });
  return ids.filter((id) => {
    return id !== "";
  });
};

const existChannelLabel = (labels) => {
  return (
    labels.findIndex((item) => {
      return item.code === codeDemandSourceChannel;
    }) > -1
  );
};

export const getChannelLabel = () => {
  let demandSourceChannelCode = Cookies.get(codeDemandSourceChannel);
  if (demandSourceChannelCode) {
    let channel = sourceChannelList.find((item) => {
      return item.id.toString() === demandSourceChannelCode;
    });
    channel = channel ? channel : sourceChannelList[0];
    return {
      code: codeDemandSourceChannel,
      value: channel.name
    };
  }
  return null;
};

export const convertParams = (params) => {
  if (!params) {
    return params;
  }
  const { labels, useChannel, ...otherParams } = cloneDeep(params);
  //saveDraft labels 是字符串 需要特殊处理一下
  if (Array.isArray(labels)) {
    // 如果 labels 是数组且 useChannel 为真，尝试添加渠道标签
    if (useChannel && !existChannelLabel(labels)) {
      const channelLabel = getChannelLabel();
      if (channelLabel) {
        labels.push(channelLabel);
      }
    }
    // 过滤和去重 labels
    const newLabels = labels
      .filter((item) => item.code && item.value && item.value !== "全国")
      .reduce(
        (acc, item) => {
          const key = `${item.code}_${item.value}`;
          if (!acc.map[key]) {
            acc.map[key] = true;
            acc.result.push(item);
          }
          return acc;
        },
        { map: {}, result: [] }
      ).result;
    // 将处理后的 labels 添加到 otherParams
    return { ...otherParams, labels: newLabels || [] };
  } else {
    if (labels) {
      return { labels, ...otherParams };
    } else {
      return { ...otherParams };
    }
  }
};

export const getProvinceByCode = (code, areaTreeData = []) => {
  if (!code) {
    return "";
  }
  const res = areaTreeData.find(
    (item) => item.id.toString() === code.toString()
  );
  if (!res) {
    return "";
  }
  switch (res.code) {
    case "province":
      return res.value;
    case "country":
      return "";
    default:
      return getProvinceByCode(res.pid, areaTreeData);
  }
};

//新版arealabel 转 老版本arealabel
/**
 * @param {} newAreaLabel
 * **/
export const getLastLevelArea = (newAreaLabel) => {
  let keys = Object.keys(newAreaLabel || {});
  let defaultArea = {
    code: "country",
    value: "全国"
  };
  if (!keys.length) {
    return defaultArea;
  }
  if (newAreaLabel["county"]) {
    return {
      code: "county",
      value: newAreaLabel["county"]
    };
  } else if (newAreaLabel["city"]) {
    return {
      code: "city",
      value: newAreaLabel["city"]
    };
  } else if (newAreaLabel["province"]) {
    return {
      code: "province",
      value: newAreaLabel["province"]
    };
  }
  return defaultArea;
};

export const getFullAreaName = (newAreaLabel) => {
  let keys = Object.keys(newAreaLabel || {});
  let fullName = "";
  if (!keys.length) {
    return "全国";
  }
  if (newAreaLabel["province"]) {
    fullName += newAreaLabel["province"];
  }
  if (newAreaLabel["city"]) {
    fullName += newAreaLabel["city"];
  }
  if (newAreaLabel["county"]) {
    fullName += newAreaLabel["county"];
  }
  return fullName;
};

const getFullArea = (id, flattenTreeData) => {
  let result = [];
  let res = {};
  const find = (id, result) => {
    let target = flattenTreeData.find((item) => {
      return item.id.toString() === id.toString();
    });
    if (!target) {
      return;
    }
    result.push(target);
    if (target.pid && target.pid.toString() !== "100000") {
      find(target.pid, result);
    }
  };
  find(id, result);
  result.reverse().forEach((item) => {
    res[item.code] = item.value;
    //res.data = item;
  });
  return res;
};

//格式化 area 数据为全量格式
//老版本arealabel 转 新版arealabel
/**
 * @param [{}] oldAreaLabels
 * **/
export const formatFullArea = (oldAreaLabels, flattenTreeData) => {
  let res = [];
  oldAreaLabels.forEach((item) => {
    if (item.id.toString() !== "100000") {
      res.push(getFullArea(item.id, flattenTreeData));
    }
  });
  return res;
};

export const labelMapToArray = (map) => {
  const { province, city, county } = map;
  let labels = [];
  if (province) {
    labels.push({ code: "province", value: province });
  }
  if (city) {
    labels.push({ code: "city", value: city });
  }
  if (county) {
    labels.push({ code: "county", value: county });
  }
  return labels;
};

export const getAreaByLabel = (labels) => {
  const lbs = labels.filter((item) => {
    return (
      item.code === "province" || item.code === "city" || item.code === "county"
    );
  });
  const p = lbs.find((item) => {
    return item.code === "province";
  });
  const c = lbs.find((item) => {
    return item.code === "city";
  });
  const co = lbs.find((item) => {
    return item.code === "county";
  });
  let res = "";
  if (p) {
    res += p.value;
  }
  if (c) {
    res += c.value;
  }
  if (co) {
    res += co.value;
  }
  return res;
};

export const getAreaValueByLabel = (labels) => {
  const lbs = labels.filter((item) => {
    return (
      item.code === "province" || item.code === "city" || item.code === "county"
    );
  });
  const p = lbs.find((item) => {
    return item.code === "province";
  });
  const c = lbs.find((item) => {
    return item.code === "city";
  });
  const co = lbs.find((item) => {
    return item.code === "county";
  });
  let res = [];
  if (p) {
    res.push(p.value);
  }
  if (c) {
    res.push(c.value);
  }
  if (co) {
    res.push(co.value);
  }
  return res;
};
