import * as echarts from "echarts";
import html2canvas from "html2canvas";
import { saveLogApi } from "@/api/log";
import { labelsList } from "@/utils/common";
import { router } from "@/router";
import { groupBy } from "lodash";
import { convertHtmlReport } from "@/api/pdf";
import { donwload } from "@/utils/request";

export const moduleList = {
  ksfx: {
    self: "KSFX",
    rdbz: {
      //热点捕捉
      self: "KSFX_RDBZ",
      download: "KSFX_RDBZ_DOWNLOAD"
    },
    ssjl: {
      //实时聚类
      self: "KSFX_SSJL",
      //聚类结果下载
      download: "KSFX_SSJL_DOWNLOAD",
      //实时聚类原始诉求列表下载
      demand_download: "KSFX_SSJL_DEMAND_DOWNLOAD"
    },
    zcwd: "KSFX_ZCWD",
    zscx: "KSFX_ZSCX"
  },
  srfx: {
    self: "SRFX",
    ddfx: {
      //堵点分析
      self: "DDFX",
      download: "DDFX_DOWNLOAD",
      ddgl: "DDFX_DDGL",
      sjgl: "DDFX_SJGL"
    },
    ydsj: {
      //异动事件
      self: "YDSJ",
      download: "YDSJ_DOWNLOAD",
      ydgl: "YDSJ_YDGL",
      sjgl: "YDSJ_SJGL"
    },
    yjjy: {
      //意见建议
      self: "YJJY",
      download: "YJJY_DOWNLOAD",
      sjgl: "YJJY_SJGL",
      zdycx: "YJJY_ZDYCX"
    },
    fmal: {
      //负面案例  智能质检
      self: "FMAL",
      download: "FMAL_DOWNLOAD",
      wgsjgl: "FMAL_WGSJGL",
      zxwgqk: "FMAL_ZXWGQK",
      wghhlb: "FMAL_WGHHLB"
    },
    tsjb: {
      //投诉举报
      self: "TSJB",
      download: "TSJB_DOWNLOAD",
      sjgl: "TSJB_SJGL",
      zdycx: "TSJB_ZDYCX"
    },
    zczt: {
      //政策专题
      self: "ZCZT",
      awj: "ZCZT_AWJCK",
      ajc: "ZCZT_AJCCK",
      asz: {
        self: "ZCZT_ASZCK",
        印花税: "ASZCK_YHS",
        消费税: "ASZCK_XFS",
        车辆购置税: "ASZCK_CGS",
        烟叶税: "ASZCK_YYS",
        资源税: "ASZCK_ZYS",
        车船税: "ASZCK_CCS",
        耕地占用税: "ASZCK_GDZYS"
      }
    }
  },
  rhfx: "RHFX",
  wsxb: {
    self: "WSXB",
    azc: {
      //按政策
      self: "WSXB_GJXZCYP",
      download: "WSXB_GJXZCYP_DOWNLOAD"
    },
    asq: {
      //按历史诉求
      self: "WSXB_GJLSSQYP",
      download: "WSXB_GJLSSQYP_DOWNLOAD"
    }
  },
  szdy: {
    self: "SZDY",
    jbsc: "SZDY_JBSC",
    spzz: "SZDY_SZRSPZZ",
    dykj: "SZDY_DYKJYJSC"
  },
  zsgl: {
    self: "ZSGL",
    zsxl: "ZSGL_ZSXL",
    wdwd: "ZSGL_WDWD"
  },
  hdzs: {
    self: "HDZS",
    znyd: "HDZS_ZNYD",
    ssfz: "HDZS_SSFZ",
    sjjk: "HDZS_SJJK"
  },
  jcfz: {
    self: "JCFZ",
    yjs: {
      self: "JCFZ_YJSSJ",
      qjdp: "YJSSJ_QJDP",
      rdgl: "YJSSJ_RDGL",
      qyjzsq: "YJSSJ_QYJZSQ",
      ssjksq: "YJSSJ_SSJKSQ",
      xsq: "YJSSJ_XSQ",
      sqyddb: "YJSSJ_SQYDDB",
      zdyfx: "YJSSJ_ZDYFX"
    },
    yhs: "JCFZ_YHSSJ",
    yrs: "JCFZ_YRSSJ"
  },
  zygl: {
    self: "ZYGL",
    qxgl: "ZYGL_QXGL",
    yhfx: "ZYGL_YHFX"
  }
};

export const highlighted = (data, keyword) => {
  if (keyword && keyword.length) {
    if (Array.isArray(keyword)) {
      keyword.forEach((item) => {
        data = data.replace(
          new RegExp(item, "gi"),
          `<span style="color: red;">${item}</span>`
        );
      });
      return data;
    } else {
      return data.replace(
        new RegExp(keyword, "gi"),
        `<span style="color: red;">${keyword}</span>`
      );
    }
  } else {
    return data;
  }
};

/**
 * 跳转讯飞星火平台
 */
export const skipXfxh = () => {
  window.open("https://xinghuo.xfyun.cn/desk", "_blank");
};

export const getLinearBarColor = (color1, color2, options = [0, 0, 0, 1]) => {
  const [x, y, x2, y2] = options;
  return new echarts.graphic.LinearGradient(
    x,
    y,
    x2,
    y2,
    [
      {
        offset: 0,
        color: color1
      },
      {
        offset: 1,
        color: color2
      }
    ],
    false
  );
};

export const getColorWithAlpha = (color, alpha) => {
  // 将颜色转换为RGBA格式
  if (color.startsWith("#")) {
    let r = color.substring(1, 3);
    let g = color.substring(3, 5);
    let b = color.substring(5, 7);
    color = `rgb(${parseInt(r, 16)}, ${parseInt(g, 16)}, ${parseInt(b, 16)})`;
  }
  if (color.startsWith("rgba(")) {
    return color;
  }

  // 将RGB格式转换为RGBA格式
  let rgb = color.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
  return `rgba(${rgb[1]}, ${rgb[2]}, ${rgb[3]}, ${alpha})`;
};

export const getImageByDom = (dom) => {
  return new Promise((resolve, reject) => {
    if (!dom) {
      console.error("no dom!");
      reject();
    }
    const width = dom.offsetWidth;
    const height = dom.offsetHeight;
    const clone = dom.cloneNode(true);
    clone.style.width = `${width}px`;
    clone.style.height = `${height}px`;
    clone.style.position = "absolute";
    clone.style.zIndex = "-1000";
    document.body.appendChild(clone);
    //可能会报 clone 没有高度啥的
    html2canvas(clone, {
      dpi: 300,
      width: width,
      height: height
    })
      .then((canvas) => {
        document.body.removeChild(clone);
        const base64 = canvas.toDataURL("image/png", 1);
        resolve(base64);
      })
      .catch((e) => {
        try {
          document.body.removeChild(clone);
        } catch (e) {}
        reject(e);
      });
  });
};

// 数字转汉字
export const toChinesNum = (num) => {
  let changeNum = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  let unit = ["", "十", "百", "千", "万"];
  num = parseInt(num);
  let getWan = (temp) => {
    let strArr = temp.toString().split("").reverse();
    let newNum = "";
    let newArr = [];
    strArr.forEach((item, index) => {
      newArr.unshift(
        item === "0" ? changeNum[item] : changeNum[item] + unit[index]
      );
    });
    let numArr = [];
    newArr.forEach((m, n) => {
      if (m !== "零") numArr.push(n);
    });
    if (newArr.length > 1) {
      newArr.forEach((m, n) => {
        if (newArr[newArr.length - 1] === "零") {
          if (n <= numArr[numArr.length - 1]) {
            newNum += m;
          }
        } else {
          newNum += m;
        }
      });
    } else {
      newNum = newArr[0];
    }

    return newNum;
  };
  let overWan = Math.floor(num / 10000);
  let noWan = num % 10000;
  if (noWan.toString().length < 4) {
    noWan = "0" + noWan;
  }
  return overWan ? getWan(overWan) + "万" + getWan(noWan) : getWan(num);
};

export const openByLink = (url, downloadFileName) => {
  if (url) {
    let link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    if (downloadFileName) {
      link.download = downloadFileName;
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const addClass = (ele, name) => {
  if (ele && name) {
    if (!hasClass(ele, name)) {
      ele.className
        ? (ele.className = ele.className + " " + name)
        : (ele.className = name);
    }
  }
};

export const removeClass = (ele, name) => {
  if (ele && name) {
    let classArr = ele.className.split(" ");
    let index = classArr.indexOf(name);
    index > -1 ? classArr.splice(index, 1) : null;
    ele.className = classArr.join(" ");
  }
};

export const hasClass = (ele, name) => {
  if (ele && name) {
    let classArr = ele.className.split(" ");
    return classArr.includes(name);
  }
};

export const useLogin = () => {
  return import.meta.env.VITE_APP_USE_LOGIN !== "false";
};

export const isMobile = () => {
  return /mobile/i.test(navigator.userAgent);
};

export const isOpen = () => {
  return window.location.href.indexOf("/open/") !== -1;
};

export const saveTracking = (names) => {
  saveLogApi(names);
};

export const convertKey = (key) => {
  const keyMap = {
    appealPeopleIdentity: {
      code: "demand_personnel_identity",
      desc: "诉求人身份"
    },
    marketType: {
      code: "levy_subject_registration_type",
      desc: "课征主体登记类型"
    },
    registrationType: {
      code: "registration_type",
      desc: "登记注册类型"
    },
    industryCategory: {
      code: "industry_small_category_name",
      desc: "行业小类"
    },
    companyType: {
      code: "enterprise_cut_type",
      desc: "企业划型"
    },
    taxpayerType: {
      code: "value_added_taxpayer_type",
      desc: "增值税纳税人类型"
    },
    businessItem: {
      code: "business_item_third",
      desc: "业务事项"
    },
    businessScenario: {
      code: "business_scenario_second",
      desc: "业务场景"
    },
    taxType: {
      code: "tax_type_second",
      desc: "税费种类"
    },
    handleTaxChannel: {
      code: "demand_channel",
      desc: "办税渠道"
    },
    departmentLine: {
      code: "department_lines",
      desc: "部门条线"
    },
    creditLevel: {
      code: "tax_credit_rating",
      desc: "纳税信用"
    },
    handleTaxStage: {
      code: "tax_processing_stage",
      desc: "办税阶段"
    },
    taxServiceAgencyType: {
      code: "tax_professional_service_organization_type",
      desc: "涉税专业服务机构类型"
    },
    taxpayerStatus: {
      code: "taxpayer_status",
      desc: "纳税人状态"
    },
    involvedIndustry: {
      code: "involved_industry",
      desc: "诉及行业"
    },
    smallMicroCompany: {
      code: "small_micro_enterprise",
      desc: "是否小型微利企业"
    },
    isProxy: {
      code: "is_proxy",
      desc: "是否疑似代理"
    },
    demandType: {
      code: "demand_type",
      desc: "诉求类型"
    },
    solutionEvaluation: {
      code: "solution_evaluation",
      desc: "解决情况"
    },
    taxPolicyMeasure: {
      code: "tax_policy_measure_second",
      desc: "政策举措"
    },
    taxPolicyTopic: {
      code: "tax_policy_topic_second",
      desc: "政策专题"
    }
  };
  return keyMap[key] || null;
};

//将数组中的数组随机分配3-5个到指定数量的模块中
export const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const distributeToFourModules = (sourceArray, moduleCount = 4) => {
  if (!sourceArray || sourceArray.length === 0) {
    return Array(moduleCount)
      .fill()
      .map(() => []);
  }
  const modules = Array(moduleCount)
    .fill()
    .map(() => []);
  const moduleSets = [];
  for (let i = 0; i < moduleCount; i++) {
    let attempts = 0;
    const maxAttempts = 100;
    while (attempts < maxAttempts) {
      const itemCount = Math.floor(Math.random() * 3) + 3;
      const shuffledArray = shuffleArray(sourceArray);
      const selectedItems = [];
      const selectedSet = new Set();
      for (const item of shuffledArray) {
        if (!selectedSet.has(item)) {
          selectedItems.push(item);
          selectedSet.add(item);
        }
        if (selectedItems.length >= itemCount) break;
      }
      const currentSet = new Set(selectedItems);
      let isDuplicate = false;
      for (let j = 0; j < i; j++) {
        const previousSet = moduleSets[j];
        if (currentSet.size !== previousSet.size) continue;
        let allElementsMatch = true;
        for (const item of currentSet) {
          if (!previousSet.has(item)) {
            allElementsMatch = false;
            break;
          }
        }
        if (allElementsMatch) {
          isDuplicate = true;
          break;
        }
      }
      if (!isDuplicate) {
        modules[i] = selectedItems;
        moduleSets[i] = currentSet;
        break;
      }
      attempts++;
    }
    if (attempts >= maxAttempts) {
      const itemCount = Math.floor(Math.random() * 3) + 3;
      const shuffledArray = shuffleArray(sourceArray);
      const selectedItems = [];
      const selectedSet = new Set();
      for (const item of shuffledArray) {
        if (!selectedSet.has(item)) {
          selectedItems.push(item);
          selectedSet.add(item);
        }
        if (selectedItems.length >= itemCount) break;
      }
      modules[i] = selectedItems;
      moduleSets[i] = new Set(selectedItems);
    }
  }
  return modules;
};

export const mergeArrays = (arr1, arr2) => {
  const labelMap = new Map();
  labelsList.forEach((item) => {
    labelMap.set(item.code, item.desc);
  });
  const arr2Map = new Map();
  arr2.forEach((item) => {
    arr2Map.set(item.code, item);
  });
  const arr1Grouped = new Map();
  arr1.forEach((item) => {
    if (!arr1Grouped.has(item.code)) {
      arr1Grouped.set(item.code, []);
    }
    arr1Grouped.get(item.code).push(item.value);
  });
  arr1Grouped.forEach((values, code) => {
    if (arr2Map.has(code)) {
      const item2 = arr2Map.get(code);
      const existingValues = item2.value.split(",");
      values.forEach((value) => {
        if (!existingValues.includes(value)) {
          item2.value = item2.value ? `${item2.value},${value}` : value;
          item2.list.push({
            name: value,
            count: "0",
            ratio: null,
            countInt: 0,
            ratioNumber: 0
          });
        }
      });
    } else {
      const newItem = {
        code: code,
        labelDescr: labelMap.get(code) || "",
        value: values.join(","),
        count: 0,
        list: values.map((value) => ({
          name: value,
          count: "0",
          ratio: null,
          countInt: 0,
          ratioNumber: 0
        }))
      };
      arr2.push(newItem);
      arr2Map.set(code, newItem);
    }
  });
  return arr2;
};

export const disabledStartTime = (date, endTime) => {
  if (endTime) {
    return date.getTime() + 8 * 60 * 60 * 1000 > new Date(endTime).getTime();
  }
  return false;
};

export const disabledEndTime = (date, startTime) => {
  if (startTime) {
    return date.getTime() + 8 * 60 * 60 * 1000 < new Date(startTime).getTime();
  }
  return false;
};

export const handleOpen = (url) => {
  if (url) {
    router.push(url);
  }
};

export const handleOpenThird = (url) => {
  if (url) {
    window.open(url, "_blank");
  }
};

const halfMonthRegexp =
  /^(\d{4})年\d{1,2}月(上|下)半月\((\d{1,2}-\d{1,2})(至(\d{1,2}-\d{1,2}))?\)$/;

export const isMonth = (name) => /^\d{4}-\d{2}$/.test(name);
//2025年1月上半月(1-1至1-15)
export const isHalfMonth = (name) => halfMonthRegexp.test(name);

export const convertFullMonthName = (name) => {
  //2025年1月上半月(1-1至1-15) -> 2025-01
  const matches = name.match(halfMonthRegexp);
  const year = matches[1]; //年
  const start = matches[3]; //起
  //const end = res[5]; //至  可能不存在
  return `${year}-${start.split("-")[0].padStart(2, "0")}`;
};

//是否可以月转季度
export const convertQuarterAble = (data, nameKey = "name", max = 12) => {
  //有超过12个月的数据
  return data.length > max && isMonth(data[0][nameKey]);
};

//是否可以半月转月
export const convertFullMonthAble = (
  data,
  nameKey = "name",
  min = 3,
  max = 7
) => {
  //数据是半月 需要 * 2
  return (
    data.length > min * 2 &&
    data.length <= max * 2 &&
    isHalfMonth(data[0][nameKey])
  );
};

//趋势图 按月
//转换月份数据名称，相同年份的月份显示为数字，不同年份的月份显示为年份-月份
export const convertMonthDataName = (data, nameKey = "name") => {
  let currentYear = "";
  return data.map((item) => {
    let newName = "";
    const name = item[nameKey];
    if (isMonth(name)) {
      newName = name;
      const [year, month] = name.split("-");
      if (currentYear !== year) {
        newName = name;
        currentYear = name.split("-")[0];
      } else {
        //相同年份 只显示月份
        newName = `${month}`;
      }
    } else {
      newName = name;
    }
    return {
      ...item,
      [nameKey]: newName
    };
  });
};

export const convertHalfMonthDataName = (data, nameKey = "name") => {
  let currentYear = "";
  return data.map((item) => {
    let newName = "";
    const name = item[nameKey];
    if (isHalfMonth(name)) {
      const matches = name.match(/(\d{4})年/);
      const year = matches[1];
      if (currentYear !== year) {
        newName = name;
        currentYear = year;
      } else {
        //相同年份 只显示月份
        newName = name.replace(`${year}年`, "");
      }
    } else {
      newName = name;
    }
    return {
      ...item,
      [nameKey]: newName
    };
  });
};

//趋势图 按季度  将多个月份的数据转换为季度数据
export const convertQuarterDataName = (
  data,
  nameKey = "name",
  valueKey = "countInt",
  max = 12
) => {
  if (convertQuarterAble(data, nameKey, max)) {
    const joinData = data.map((item) => {
      const [year, month] = item[nameKey].split("-");
      const quarter = Math.ceil(Number(month) / 3);
      const quarterName = ["1-3月", "4-6月", "7-9月", "10-12月"][quarter - 1];
      return {
        [nameKey]: `${year}年${quarterName}`,
        [valueKey]: item[valueKey],
        orgData: item
      };
    });
    const groupData = groupBy(joinData, (item) => item[nameKey]);
    for (const key in groupData) {
      groupData[key] = groupData[key].reduce(
        (prev, cur) => {
          prev[valueKey] += Number(cur[valueKey]);
          prev.orgData = [...prev.orgData, cur.orgData];
          return prev;
        },
        { [nameKey]: key, [valueKey]: 0, orgData: [] }
      );
    }
    return Object.values(groupData);
  }
  return [];
};

//将多个半月的数据转换为月份数据
export const convertFullMonthDataName = (
  data,
  nameKey = "name",
  valueKey = "countInt",
  min = 3,
  max = 7
) => {
  if (convertFullMonthAble(data, nameKey, min, max)) {
    const joinData = data.map((item) => {
      const name = convertFullMonthName(item[nameKey]);
      return {
        [nameKey]: name,
        [valueKey]: item[valueKey],
        orgData: item
      };
    });
    const groupData = groupBy(joinData, (item) => item[nameKey]);
    for (const key in groupData) {
      groupData[key] = groupData[key].reduce(
        (prev, cur) => {
          prev[valueKey] += Number(cur[valueKey]);
          prev.orgData = [...prev.orgData, cur.orgData];
          return prev;
        },
        { [nameKey]: key, [valueKey]: 0, orgData: [] }
      );
    }
    const result = Object.values(groupData);
    return convertMonthDataName(result, nameKey);
  }
  return [];
};

export const copyText = async (text) => {
  if (!navigator.clipboard) {
    const tempInput = document.createElement("input");
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand("copy");
    document.body.removeChild(tempInput);
    return;
  }
  return await navigator.clipboard.writeText(text);
};

const parseHtmlTemplate = (html, type = "pdf") => {
  let baseStyle = `
    .app-marked {
      line-height: 1.7;
    }
    .app-marked p {
      margin: 0 0 0.4em 0;
    }
    .app-marked h1{
      margin: 0 0 1.2em;
    }
    .app-marked h2{
      margin: 0.6em 0 0.6em;
    }
    .app-marked h3{
      margin: 0.4em 0 0.4em;
    }
    .app-marked h4,
    .app-marked h5,
    .app-marked h6 {
      margin: 0.2em 0 0.2em;
    }
    .app-marked > .marked  > *:nth-child(1) {
      text-align: center;
    }
  `;
  if (type === "word") {
    baseStyle = `
      .app-marked {
        line-height: 2.2;
      }
      .app-marked p {
        margin: 0 0 1em 0;
      }
      .app-marked h1{
        margin: 0 0 2.4em;
      }
      .app-marked h2{
        margin: 1.2em 0 1.2em;
      }
      .app-marked h3{
        margin: 0.8em 0 0.8em;
      }
      .app-marked h4,
      .app-marked h5,
      .app-marked h6 {
        margin: 0.4em 0 0.4em;
      }
    `;
  }
  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <style> 
          .app-marked {
            font-family: "FangSong", "仿宋", "STFangsong", serif;
            font-size: 21px;
            line-height: 1.7;
            color: #000000;
          }
          .app-marked p {
            text-indent: 2em;
          }
          .app-marked h1 {
            font-family: "SimSun", "宋体", "STSong", serif;
            font-weight: bold;
            font-size: 29px;
            line-height: 1.4;
            text-align: center;
            page-break-after: avoid;
          }
          .app-marked h2 {
            font-family: "SimHei", "黑体", "Microsoft YaHei", sans-serif;
            font-weight: normal;
            font-size: 21px;
            line-height: 1.7;
            text-indent: 0;
          }
          .app-marked h3 {
            font-family: "KaiTi", "楷体", "STKaiti", serif;
            font-weight: normal;
            font-size: 21px;
            line-height: 1.7;
          }
          .app-marked h4,
          .app-marked h5,
          .app-marked h6 {
            font-family: inherit;
            font-weight: normal;
            font-size: 21px;
            line-height: 1.7;
          }
          .app-marked ul,
          .app-marked ol {
            font-family: inherit;
            font-size: 21px;
            line-height: 1.7;
            list-style-position: outside;
            margin-left: 40px;
            margin-top: 10px;
            margin-bottom: 10px;
          }
          .app-marked li {
            margin: 0;
            text-indent: 0;
          }
            
          .app-marked ul li, .app-marked ol li ul li {
            list-style-type: disc !important;
          }
            
          .app-marked ol li, .app-marked ul li ol li {
            list-style-type: decimal !important;
          }

          .app-marked li + li {
            margin-top: 0.2em;
          }

          .app-marked li p {
            text-indent: 0;
          }
          .app-marked table {
            width: 100%;
            border-collapse: collapse;
            font-family: "FangSong", "仿宋", "STFangsong", serif;
            font-size: 21px;
            line-height: 1.7;
          }
          .app-marked table th,
          .app-marked table td {
            border: 1px solid #ddd;
            padding: 8px;
          }
          .app-marked table th {
            word-break: keep-all;
          }
          .app-marked hr {
            margin: 10px 0;
          }
          ${baseStyle}
        </style>
      </head>
      <body>${html}</body>
    </html>
  `;
};

export const exportHtml = (html, title, type, isDownload = true) => {
  const fileType =
    type === "pdf"
      ? "application/pdf"
      : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const suffix = type === "pdf" ? ".pdf" : ".docx";
  const htmlContent = parseHtmlTemplate(html, type);
  console.log(htmlContent);
  return new Promise((resolve, reject) => {
    convertHtmlReport(htmlContent, type)
      .then((buffer) => {
        const file = new File([buffer], title + suffix, {
          type: fileType
        });
        if (isDownload) {
          const url = window.URL.createObjectURL(file);
          donwload(url, title + suffix);
          resolve();
        } else {
          const reader = new FileReader();
          reader.onload = function (e) {
            const base64 = e.target.result;
            resolve(base64);
          };
          reader.readAsDataURL(file);
        }
      })
      .catch((error) => {
        console.error(`${type} 生成失败:`, error);
        reject(error);
      });
  });
};
