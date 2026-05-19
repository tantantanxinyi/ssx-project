/*
 * @Author: 张婷婷
 * @Date: 2024-06-28 23:40:10
 * @Description:
 * @LastEditors: 张婷婷
 * @LastEditTime: 2024-07-22 13:40:13
 * @FilePath: /sfsq/src/utils/request.js
 */
import axios from "axios";
import { ElMessageBox } from "element-plus";
import { ElLoading } from "element-plus";
import { convertParams } from "@/utils/labels";
import { useLogin } from "@/utils";

axios.defaults.baseURL = import.meta.env.VITE_APP_BASE_API;
axios.defaults.timeout = 60000 * 30;

axios.interceptors.request.use(
  function (config) {
    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  function (response) {
    if (response.status === 200) {
      const data = response.data;
      const { ret, redirectUrl, data: r_data } = data;
      let r_ret = ret,
        r_redirectUrl = redirectUrl;
      if (r_data && r_data.ret && r_data.redirectUrl) {
        r_ret = r_data.ret;
        r_redirectUrl = r_data.redirectUrl;
      }
      if (r_ret === 302 && r_redirectUrl && useLogin()) {
        window.location.replace(r_redirectUrl);
        return Promise.reject();
      }
      const code = data?.code || 0;
      const msg = data.message || "系统未知错误";
      if (code === 0) {
        return Promise.resolve(response);
      } else {
        ElMessageBox.alert("请求失败：" + msg, "提示");
        return Promise.reject(new Error(msg));
      }
    } else {
      ElMessageBox.alert("请求出错", "提示");
      return Promise.reject(new Error("请求出错"));
    }
  },
  function (error) {
    // ElMessageBox.alert(error.message || "服务异常，请稍后再试");
    return Promise.reject(error);
  }
);

/**
 * get方法，对应get请求
 * @param {String} url [请求的url地址]
 * @param {Object} params [请求时携带的参数]
 * useChannel
 */
export function get(url, params = {}) {
  // const channel = Cookies.get(codeDemandSourceChannel);
  // let headers = {};
  // if (channel && !(params && params[dscFlag] == true)) {
  //   headers[codeDemandSourceChannel] = channel;
  // }
  params = convertParams(params);
  return new Promise((resolve, reject) => {
    axios
      .get(url, {
        params: params
      })
      .then((res) => {
        resolve(res.data);
      })
      .catch((err) => {
        reject(err.data);
      });
  });
}

/**
 * post方法，对应post请求
 * @param {String} url [请求的url地址]
 * @param {Object} params [请求时携带的参数]
 * @param {Object} config [其他配置参数]
 */
export function post(url, params = {}, config = {}) {
  // const channel = Cookies.get(codeDemandSourceChannel);
  // if (channel && !(params && params[dscFlag] == true)) {
  //   headers[codeDemandSourceChannel] = channel;
  // }
  params = convertParams(params);
  let headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Credentials": true
  };
  // if (headers["Content-Type"] === "application/x-www-form-urlencoded") {
  //   params = QS.stringify(params);
  // }
  return new Promise((resolve, reject) => {
    axios
      .post(url, params, { headers, ...config })
      .then((res) => {
        resolve(res.data);
      })
      .catch((err) => {
        reject(err);
      });
  });
}

export const donwload = (url, title) => {
  const eleLink = document.createElement("a"); //创建一个a标签
  eleLink.href = url; //下载的文件连接，实际就是下载的数据流
  eleLink.download = title; //下载的文件名称
  document.body.appendChild(eleLink);
  eleLink.click(); //模拟下载文件
  window.URL.revokeObjectURL(url);
};

const preview = (url) => {
  const eleLink = document.createElement("a"); //创建一个a标签
  eleLink.href = url; //下载的文件连接，实际就是下载的数据流
  eleLink.target = "_blank";
  document.body.appendChild(eleLink);
  eleLink.click(); //模拟下载文件
  window.URL.revokeObjectURL(url);
};

/**
 * post方法  工单下载
 * @param {String} url [请求的url地址]
 * @param {Object} title [文件命]
 * @param {Object} params [参数]
 */
export function downloadFile(title, url, params = {}, maxCount = "") {
  const downloadFn = () => {
    const loadingInstance = ElLoading.service({ fullscreen: true });
    let headers = {};
    params = convertParams(params);
    axios
      .post(url, params, { headers, responseType: "blob" })
      .then((res) => {
        const blob = res.data;
        if (blob.type === "application/json") {
          ElMessageBox.alert("文件不存在", "提示");
        } else {
          const url = window.URL.createObjectURL(blob);
          donwload(url, title);
        }
        loadingInstance.close();
      })
      .catch((error) => {
        console.log(error);
      });
  };
  if (maxCount) {
    ElMessageBox.confirm(`仅支持导出${maxCount}条数据，是否导出？`, "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    })
      .then(() => {
        downloadFn();
      })
      .catch(() => {});
  } else {
    downloadFn();
  }
}

const previewFileType = ["application/pdf"];

export function downloadFileOrPreview(title, url, params = {}) {
  const loadingInstance = ElLoading.service({ fullscreen: true });
  let headers = {};
  params = convertParams(params);
  return new Promise((resolve, reject) => {
    axios
      .post(url, params, { headers, responseType: "blob" })
      .then((res) => {
        const blob = res.data;
        const type = blob.type;
        if (type === "application/json") {
          ElMessageBox.alert("文件不存在", "提示");
        } else {
          const url = window.URL.createObjectURL(blob);
          if (previewFileType.includes(type)) {
            //preview(url);
            resolve({
              title,
              url
            });
          } else {
            donwload(url, title);
            resolve();
          }
        }
        loadingInstance.close();
      })
      .catch((error) => {
        reject(error);
      });
  });
}

export const myGet = (url, params = {}) => {
  return get(
    url,
    Object.assign({}, params, {
      useChannel: true
    })
  );
};

export const myPost = (url, params = {}, config = {}) => {
  return post(
    url,
    Object.assign({}, params, {
      useChannel: true
    }),
    config
  );
};

// export const myDownloadFile = (title, url, params = {}) => {
//   return downloadFile(
//     title,
//     url,
//     Object.assign({}, params, {
//       useChannel: true
//     })
//   );
// };

const cancelTokenMap = new Map();
export const myPostWithCancle = async (url, params = {}, config = {}) => {
  const oldController = cancelTokenMap.get(url);
  if (oldController) {
    oldController.abort();
  }
  const controller = new AbortController();
  cancelTokenMap.set(url, controller);
  return post(
    url,
    Object.assign({}, params, {
      useChannel: true
    }),
    Object.assign({}, config, {
      signal: controller.signal
    })
  ).then((res) => {
    cancelTokenMap.delete(url);
    return res;
  });
};
