/*
 * @Author: 张婷婷
 * @Date: 2024-07-10 15:16:22
 * @Description:加密
 * @LastEditors: 张婷婷
 * @LastEditTime: 2024-07-10 15:59:20
 * @FilePath: /sfsq/src/utils/safety.js
 */

import CryptoJS from "crypto-js";

const VUE_APP_SAFETY_KEY = "F37FEE4C533045D1";
const VUE_APP_SAFETY_IV = "ahhx965432123456";

const config = {
  key: CryptoJS.enc.Utf8.parse(VUE_APP_SAFETY_KEY),
  mode: CryptoJS.mode.CBC,
  iv: CryptoJS.enc.Utf8.parse(VUE_APP_SAFETY_IV),
  padding: CryptoJS.pad.Pkcs7
};

// AES加密
export function aesEncrypt(str) {
  const srcs = CryptoJS.enc.Utf8.parse(str);
  const encrypted = CryptoJS.AES.encrypt(srcs, config.key, {
    iv: config.iv,
    mode: config.mode,
    padding: config.padding
  });

  return encrypted.ciphertext.toString();
}

// AES解密
export function aesDecrypt(str) {
  const encryptedHexStr = CryptoJS.enc.Hex.parse(str);
  const srcs = CryptoJS.enc.Base64.stringify(encryptedHexStr);
  const decrypt = CryptoJS.AES.decrypt(srcs, config.key, {
    iv: config.iv,
    mode: config.mode,
    padding: config.padding
  });
  const decryptedStr = decrypt.toString(CryptoJS.enc.Utf8);
  // console.log("解析获得数据：" + decryptedStr);
  return decryptedStr;
}
