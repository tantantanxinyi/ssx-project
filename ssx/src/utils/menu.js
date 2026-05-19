// import rhfxImage from "@/assets/images/rhfx.png";
// import rhfxImageHover from "@/assets/images/rhfx-hover.png";
// import zcfxImage from "@/assets/images/zcfx.png";
// import zcfxImageHover from "@/assets/images/zcfx-hover.png";
// import sjfxImage from "@/assets/images/sjfx.png";
// import sjfxImageHover from "@/assets/images/sjfx-hover.png";
// import yyfxImage from "@/assets/images/yyfx.png";
// import yyfxImageHover from "@/assets/images/yyfx-hover.png";
// import yjjyImage from "@/assets/images/yjjy.png";
// import yjjyImageHover from "@/assets/images/yjjy-hover.png";
// import dbfxImage from "@/assets/images/dbfx.png";
// import dbfxImageHover from "@/assets/images/dbfx-hover.png";
// import bqfxImage from "@/assets/images/bqfx.png";
// import bqfxImageHover from "@/assets/images/bqfx-hover.png";
// import gtfxImage from "@/assets/images/gtfx.png";
// import gtfxImageHover from "@/assets/images/gtfx-hover.png";
// import znzjImage from "@/assets/images/znzj.png";
// import znzjImageHover from "@/assets/images/znzj-hover.png";
// import ddydImage from "@/assets/images/wsxb/ddyd.png";
// import ddydImageHover from "@/assets/images/wsxb/ddyd-hover.png";
// import zcbdImage from "@/assets/images/wsxb/zcbd.png";
// import zcbdImageHover from "@/assets/images/wsxb/zcbd-hover.png";
// import rdypImage from "@/assets/images/wsxb/rdyp.png";
// import rdypImageHover from "@/assets/images/wsxb/rdyp-hover.png";
// import lsypImage from "@/assets/images/lsyp.png";
// import lsypImageHover from "@/assets/images/lsyp-hover.png";
// import zcypImage from "@/assets/images/zcyp.png";
// import zcypImageHover from "@/assets/images/zcyp-hover.png";
// import { hasIndexPerm } from "./perm";
// import { useLogin } from "@/utils";
// import { useStore } from "vuex";
// export const menu1_default = [
//   {
//     name: "堵点分析",
//     path: "/blockageAnalysis",
//     key: "/ssx/blockageAnalysis",
//     img: [yyfxImage, yyfxImageHover]
//   },
//   {
//     name: "异动事件",
//     path: "/emergencyAnalysis",
//     key: "/ssx/emergencyAnalysis",
//     img: [sjfxImage, sjfxImageHover]
//   },
//   {
//     name: "意见建议",
//     path: "/opinionSuggestionNew",
//     key: "/ssx/opinionSuggestionNew",
//     img: [yjjyImage, yjjyImageHover]
//   },
//   {
//     name: "投诉举报",
//     path: "/complainReport",
//     key: "/ssx/complainReport",
//     img: [yjjyImage, yjjyImageHover]
//   },
//   {
//     name: "智能质检",
//     path: "/qualityTesting",
//     key: "/ssx/qualityTesting",
//     img: [znzjImage, znzjImageHover]
//   },
//   {
//     name: "政策分析",
//     path: "/policyAnalysis",
//     key: "/ssx/policyAnalysis",
//     img: [zcfxImage, zcfxImageHover]
//   },
//   {
//     name: "融合分析",
//     path: "/intelligentAnalysis",
//     key: "/ssx/intelligentAnalysis",
//     img: [rhfxImage, rhfxImageHover]
//   }
//   // { name: "意见建议", path: "/opinionSuggestion", img: [yjjyImage, yjjyImageHover] },
//   // { name: "对比分析", path: "/duibifenx", img: [dbfxImage, dbfxImageHover], disabled: true },
//   // { name: "标签分析", path: "/biaoqianfenx", img: [bqfxImage, bqfxImageHover], disabled: true },
//   // { name: "个体分析", path: "/getifenx", img: [gtfxImage, gtfxImageHover], disabled: true }
// ];

// export const menu2_default = [
//   {
//     name: "按历史诉求研判",
//     path: "/wsxb/history",
//     key: "/ssx/wsxb/history",
//     img: [lsypImage, lsypImageHover]
//   },
//   {
//     name: "按政策研判",
//     path: "/wsxb/policy",
//     key: "/ssx/wsxb/policy",
//     img: [zcypImage, zcypImageHover]
//   }
// ];

// export const getUserMenu = (menuList) => {
//   const store = useStore();
//   const menu = store.state.user.menu;
//   if (!menuList || !menuList.length) {
//     return [];
//   }
//   let res = [];
//   const findMenu = (nodes) => {
//     nodes.forEach((item) => {
//       let target = menuList.find((pr) => {
//         return pr.key === item.value;
//       });
//       if (target) {
//         res.push(
//           Object.assign({}, target, {
//             sort: item.sort
//           })
//         );
//       }
//       if (item.nodes && item.nodes.length) {
//         findMenu(item.nodes);
//       }
//     });
//   };
//   findMenu(menu[0].nodes);
//   return res.sort((a, b) => {
//     return a.sort - b.sort;
//   });
// };

// //根据菜单权限返回当前首页菜单栏默认跳转的路由
// export const getMenuIndex = (defaultIndex, name) => {
//   if (!(hasIndexPerm(name) && useLogin())) {
//     return defaultIndex;
//   }
//   let menu = [];
//   if (name === "智能分析") {
//     menu = getUserMenu(menu1_default);
//   } else if (name === "未诉先办") {
//     menu = getUserMenu(menu2_default);
//   } else {
//     return defaultIndex;
//   }
//   if (menu && menu.length) {
//     const flag = menu.find((item) => item.path === defaultIndex);
//     if (flag) {
//       return defaultIndex;
//     } else {
//       return menu[0].path;
//     }
//   }
//   return defaultIndex;
// };
