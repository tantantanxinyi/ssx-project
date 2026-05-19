/*
 * @Author: 张婷婷
 * @Date: 2024-07-06 14:58:01
 * @Description:
 * @LastEditors: 张婷婷
 * @LastEditTime: 2024-07-16 15:57:23
 * @FilePath: /sfsq/src/components/ai-assistant/useData.js
 */
// 会员权益详情
import CryptoJS from "crypto-js";
import { Client } from "@/utils/client";
import { guid } from "@/utils/guid";
import store from "@/store";
/**角色字典 */
export const RoleMap = {
  Assistant: "assistant", //ai助手
  User: "user" //用户
};
let client = null;

const sparkConfig = {
  apiKey: "4e343a99918742ad6b7149052980d876",
  apiSecret: "YzdkZWRjZDQ5YzZmNmM2YzIxMmRlYmMy",
  httpUrl: "wss://spark-api.xf-yun.com/v1/x1"
  //httpUrl: "https://spark-api-open.xf-yun.com/v2"
};

const sparkConfig2 = {
  apiKey: "4e343a99918742ad6b7149052980d876",
  apiSecret: "YzdkZWRjZDQ5YzZmNmM2YzIxMmRlYmMy",
  httpUrl: "wss://spark-api.xf-yun.com/v4.0/chat"
};

const dsConfig = {
  httpUrl: "wss://maas-api.cn-huabei-1.xf-yun.com/v1.1/chat",
  apiKey: "4e343a99918742ad6b7149052980d876",
  apiSecret: "YzdkZWRjZDQ5YzZmNmM2YzIxMmRlYmMy"
};

/**sp slow地址 */
class MessageAuthUrl {
  constructor() {
    // 讯飞appkey与Secret;
    const apiKey = sparkConfig.apiKey;
    const apiSecret = sparkConfig.apiSecret;
    //ws url鉴权
    const httpUrl = new URL(sparkConfig.httpUrl);
    const url = "wss://" + httpUrl.host + httpUrl.pathname;
    const host = "spark-api.xf-yun.com";
    const date = new Date().toGMTString();
    const algorithm = "hmac-sha256";
    const headers = "host date request-line";
    const signatureOrigin = `host: ${host}\ndate: ${date}\nGET ${httpUrl.pathname} HTTP/1.1`;
    const signatureSha = CryptoJS.HmacSHA256(signatureOrigin, apiSecret);
    const signature = CryptoJS.enc.Base64.stringify(signatureSha);
    const authorizationOrigin = `api_key="${apiKey}", algorithm="${algorithm}", headers="${headers}", signature="${signature}"`;
    const authorization = btoa(authorizationOrigin);
    const authorizationUrl = `${url}?authorization=${authorization}&date=${date}&host=${host}`;

    this.url = authorizationUrl;
  }
}

/**ds鉴权地址 */
class MessageAuthUrl2 {
  constructor() {
    const apiKey = dsConfig.apiKey;
    const apiSecret = dsConfig.apiSecret;
    const httpUrl = new URL(dsConfig.httpUrl);

    const host = httpUrl.host;
    const path = httpUrl.pathname;
    const date = new Date().toGMTString();
    const method = "GET";

    const signatureOrigin = `host: ${host}\ndate: ${date}\n${method} ${path} HTTP/1.1`;
    const signatureSha = CryptoJS.HmacSHA256(signatureOrigin, apiSecret);
    const signature = CryptoJS.enc.Base64.stringify(signatureSha);

    const authorizationOrigin = `api_key="${apiKey}", algorithm="hmac-sha256", headers="host date request-line", signature="${signature}"`;
    const authorization = btoa(authorizationOrigin);

    const searchParams = new URLSearchParams({
      host,
      date,
      authorization
    });

    this.url = `${httpUrl}?${searchParams.toString()}`;
  }
}

class MessageAuthUrl3 {
  constructor() {
    this.url = store.state.user.urls["tcsr.websocket"];
  }
}

/**sp fast鉴权地址 */
class MessageAuthUrl4 {
  constructor() {
    // 讯飞appkey与Secret;
    const apiKey = sparkConfig2.apiKey;
    const apiSecret = sparkConfig2.apiSecret;
    //ws url鉴权
    const httpUrl = new URL(sparkConfig2.httpUrl);
    const url = "wss://" + httpUrl.host + httpUrl.pathname;
    const host = "spark-api.xf-yun.com";
    const date = new Date().toGMTString();
    const algorithm = "hmac-sha256";
    const headers = "host date request-line";
    const signatureOrigin = `host: ${host}\ndate: ${date}\nGET ${httpUrl.pathname} HTTP/1.1`;
    const signatureSha = CryptoJS.HmacSHA256(signatureOrigin, apiSecret);
    const signature = CryptoJS.enc.Base64.stringify(signatureSha);
    const authorizationOrigin = `api_key="${apiKey}", algorithm="${algorithm}", headers="${headers}", signature="${signature}"`;
    const authorization = btoa(authorizationOrigin);
    const authorizationUrl = `${url}?authorization=${authorization}&date=${date}&host=${host}`;
    this.url = authorizationUrl;
  }
}

/**
 * sp slow
 */
export class MessageText {
  constructor(content, useNet = false) {
    const appId = "52e62c1d";
    const chat = {
      domain: "x1",
      temperature: 0.5,
      max_tokens: 8000
    };
    const net = {
      tools: [
        {
          type: "web_search",
          web_search: {
            enable: true,
            search_mode: "deep"
          }
        }
      ]
    };
    this.data = {
      header: {
        app_id: appId,
        uid: "uuid"
      },
      parameter: {
        chat: useNet ? Object.assign({}, chat, net) : chat
      },
      payload: {
        message: {
          text: Array.isArray(content) ? content : [content]
        }
      }
    };
  }
}

// ds
export class MessageText2 {
  constructor(content, useNet = false) {
    const appId = "52e62c1d";
    const chat = {
      domain: "xdeepseekv3",
      temperature: 1,
      top_k: 1,
      max_tokens: 8000
    };
    const net = {
      question_type: "knowledge"
    };
    this.data = {
      header: {
        app_id: appId,
        uid: "12345",
        patch_id: ["0"]
      },
      parameter: {
        chat: useNet ? Object.assign({}, chat, net) : chat
      },
      payload: {
        message: {
          text: Array.isArray(content) ? content : [content]
        }
      }
    };
  }
}

/**
 * sp fast
 */
export class MessageText4 {
  constructor(content) {
    const appId = "52e62c1d";
    this.data = {
      header: {
        app_id: appId,
        uid: "uuid"
      },
      parameter: {
        chat: {
          domain: "4.0Ultra",
          temperature: 0.5,
          max_tokens: 8000,
          tools: [
            {
              type: "web_search",
              web_search: {
                enable: true,
                search_mode: "normal"
              }
            }
          ]
        }
      },
      payload: {
        message: {
          text: Array.isArray(content) ? content : [content]
        }
      }
    };
  }
}

export class MessageText3 {
  constructor(authType, content) {
    const callId = guid.newGUID();
    const urls = store.state.user.urls;
    let channelId = "";
    if (authType === 2) {
      channelId = urls["tcsr.channelId.default"];
    } else if (authType === 3) {
      channelId = urls["tcsr.channelId.qa"];
    } else if (authType === 4) {
      channelId = urls["tcsr.channelId.chat"];
    }

    this.init = {
      callId: callId,
      channelId: channelId,
      callType: 4,
      inAction: 8,
      inParams: {}
    };
    this.data = {
      callId: callId,
      channelId: channelId,
      inAction: 9,
      inParams: {
        flowResultType: 1,
        input: content
      }
    };
  }
}

const instanceList = [
  {
    // sp slow
    AUTH: MessageAuthUrl,
    MESSAGE: MessageText
  },
  {
    //ds
    AUTH: MessageAuthUrl2,
    MESSAGE: MessageText2
  },
  {
    // tcsr default
    AUTH: MessageAuthUrl3,
    MESSAGE: MessageText3
  },
  {
    // tcsr qa
    AUTH: MessageAuthUrl3,
    MESSAGE: MessageText3
  },
  {
    // tcsr chat
    AUTH: MessageAuthUrl3,
    MESSAGE: MessageText3
  },
  {
    //ds +  net
    AUTH: MessageAuthUrl2,
    MESSAGE: MessageText2
  },
  {
    //sp +  net
    AUTH: MessageAuthUrl,
    MESSAGE: MessageText
  },
  {
    //sp + net +  fast
    AUTH: MessageAuthUrl4,
    MESSAGE: MessageText4
  }
];

function send(chatList, onMessage, authType = 0, onError, useThinking = false) {
  const { AUTH, MESSAGE } = instanceList[authType];
  const url = new AUTH().url;
  const sid = Array.isArray(chatList)
    ? chatList[0].sid || guid.newGUID()
    : guid.newGUID();
  if (!Array.isArray(chatList)) {
    chatList = [{ content: chatList, role: RoleMap.User, sid: sid }];
  } else {
    //只保留最后10轮对话
    chatList.slice(-10).forEach((item) => {
      if (!item.sid) {
        item.sid = sid;
      }
    });
  }

  if ([2, 3, 4].includes(authType)) {
    const { init, data } = new MESSAGE(authType, chatList);
    client = new Client(
      url,
      () => {
        //先初始化
        client.send(JSON.stringify(init));
        client.send(JSON.stringify(data));
      },
      () => {
        console.log("ws断开连接");
      },
      (res) => {
        if (typeof onMessage === "function") {
          const { outAction, outParams, message } = res;
          if (outAction === 9) {
            const { stopFlag, content, answerType } = outParams;
            //正常返回
            //4 拒绝
            if (answerType === 1 || answerType === 2 || answerType === 4) {
              onMessage({
                header: {
                  code: message === "success" ? 0 : -1,
                  message: message,
                  status: stopFlag,
                  answerType: answerType
                },
                content: content || ""
              });
            }
          }
        }
      },
      (e) => {
        typeof onError === "function" && onError(e);
      }
    ).init();
  } else {
    client = new Client(
      url,
      () => {
        //ds spark
        let msg = {};
        if ([0, 1].includes(authType)) {
          msg = new MESSAGE(chatList).data;
        } else if ([5, 6, 7].includes(authType)) {
          msg = new MESSAGE(chatList, true).data;
        }
        client.send(JSON.stringify(msg));
      },
      () => {
        console.log("ws断开连接");
      },
      (res) => {
        if (typeof onMessage === "function") {
          //分析过程
          let reasoningContent =
            res.payload?.choices?.text[0]?.reasoning_content;
          if (!reasoningContent) {
            const content = res.payload?.choices?.text[0]?.content || "";
            onMessage({
              header: res.header,
              content: content,
              reasoningContent: ""
            });
          } else {
            if (useThinking) {
              onMessage({
                header: res.header,
                content: "",
                reasoningContent: reasoningContent
              });
            }
          }
        }
      },
      (e) => {
        typeof onError === "function" && onError(e);
      }
    ).init();
  }
  return client;
}

function stopOutPut() {
  client && client.close();
}

export { send, stopOutPut };
