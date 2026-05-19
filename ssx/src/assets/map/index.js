import china from "@/assets/map/china.json";
import beijing from "./province/beijing";
import tianjin from "./province/tianjin";
import hebei from "./province/hebei";
import shanxi from "./province/shanxi";
import neimeng from "./province/neimeng";
import liaoning from "./province/liaoning";
import jilin from "./province/jilin";
import heilongjiang from "./province/heilongjiang";
import shanghai from "./province/shanghai";
import jiangsu from "./province/jiangsu";
import zhejiang from "./province/zhejiang";
import anhui from "./province/anhui";
import fujian from "./province/fujian";
import jiangxi from "./province/jiangxi";
import shandong from "./province/shandong";
import henan from "./province/henan";
import hubei from "./province/hubei";
import hunan from "./province/hunan";
import guangdong from "./province/guangdong";
import guangxi from "./province/guangxi";
import hainan from "./province/hainan";
import chongqing from "./province/chongqing";
import sichuan from "./province/sichuan";
import guizhou from "./province/guizhou";
import yunnan from "./province/yunnan";
import xizang from "./province/xizang";
import shanxi2 from "./province/shanxi2";
import gansu from "./province/gansu";
import qinghai from "./province/qinghai";
import ningxia from "./province/ningxia";
import xinjiang from "./province/xinjiang";
import taiwan from "./province/taiwan";
import xianggang from "./province/xianggang";
import aomen from "./province/aomen";

import dalian from "./province/dalian";
import ningbo from "./province/ningbo";
import shenzhen from "./province/shenzhen";
import xiamen from "./province/xiamen";
import qingdao from "./province/qingdao";

export const getMapByCode = (code) => {
  let map = {
    100000: china,
    //省、直辖市、自治区、建设兵团
    110000: beijing,
    120000: tianjin,
    130000: hebei,
    140000: shanxi,
    150000: neimeng,
    210000: liaoning,
    220000: jilin,
    230000: heilongjiang,
    310000: shanghai,
    320000: jiangsu,
    330000: zhejiang,
    340000: anhui,
    350000: fujian,
    360000: jiangxi,
    370000: shandong,
    410000: henan,
    420000: hubei,
    430000: hunan,
    440000: guangdong,
    450000: guangxi,
    460000: hainan,
    500000: chongqing,
    510000: sichuan,
    520000: guizhou,
    530000: yunnan,
    540000: xizang,
    610000: shanxi2,
    620000: gansu,
    630000: qinghai,
    640000: ningxia,
    650000: xinjiang,
    710000: taiwan,
    810000: xianggang,
    820000: aomen,

    //计划单列市
    210200: dalian,
    330200: ningbo,
    440300: shenzhen,
    350200: xiamen,
    370200: qingdao
  };
  return map[code];
};
