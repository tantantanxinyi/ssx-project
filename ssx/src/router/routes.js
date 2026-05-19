import Layout from "@/views/layout/index.vue";
import { moduleList } from "@/utils";

export const routes = [
  {
    path: "/",
    name: "Layout",
    component: Layout,
    redirect: "/home",
    children: [
      {
        path: "home",
        name: "Home",
        meta: { title: "首页" },
        component: () => import("@/views/home/index2.vue")
      },
      {
        path: "userAnalysis",
        name: "UserAnalysis",
        meta: { title: "用户统计分析", key: moduleList.zygl.yhfx },
        component: () => import("@/views/userAnalysis/index.vue")
      },
      {
        path: "document",
        name: "Document",
        meta: { title: "我的文档", key: moduleList.zsgl.wdwd },
        component: () => import("@/views/topicReport/index.vue")
      },
      {
        path: "document/details",
        name: "DocumentDetails",
        meta: { title: "专题报告详情" },
        component: () => import("@/views/topicReport/reportDetails.vue")
      },
      {
        path: "entryQuery",
        name: "EntryQuery",
        meta: { title: "定制化捕捉", key: moduleList.ksfx.rdbz.self },
        component: () => import("@/views/entryQuery/index.vue")
      },
      {
        path: "problemAnalysis",
        name: "ProblemAnalysis",
        meta: { title: "问题分析" },
        component: () => import("@/views/entryQuery/problemAnalysis.vue")
      },
      {
        path: "blockageAnalysis",
        name: "BlockageAnalysis",
        meta: { title: "堵点分析", key: moduleList.srfx.ddfx.self },
        component: () => import("@/views/blockageAnalysis/index.vue")
      },
      {
        path: "blockageDetail",
        name: "BlockageDetail",
        meta: { title: "堵点分析详情" },
        component: () => import("@/views/blockageAnalysis/details.vue")
      },
      {
        path: "emergencyAnalysis",
        name: "EmergencyAnalysis",
        meta: { title: "异动事件", key: moduleList.srfx.ydsj.self },
        component: () => import("@/views/emergencyAnalysis/index.vue")
      },
      {
        path: "emergencyDetail",
        name: "EmergencyDetail",
        meta: { title: "异动事件详情" },
        component: () => import("@/views/emergencyAnalysis/details.vue")
      },
      {
        path: "opinionSuggestionNew",
        name: "OpinionSuggestionNew",
        meta: { title: "意见建议", key: moduleList.srfx.yjjy.self },
        component: () => import("@/views/opinionSuggestionNew/index.vue")
      },
      {
        path: "opinionSuggestionMain",
        name: "OpinionSuggestionMain",
        meta: { title: "意见建议聚合/非聚合" },
        component: () => import("@/views/opinionSuggestionNew/suggestMain.vue")
      },
      {
        path: "suggestGroupDetail",
        name: "SuggestGroupDetail",
        meta: { title: "聚类意见" },
        component: () =>
          import("@/views/opinionSuggestionNew/suggestGroupDetail.vue")
      },
      {
        path: "policyAnalysis",
        name: "PolicyAnalysis",
        meta: { title: "政策分析", key: moduleList.srfx.zczt.self },
        component: () => import("@/views/policyAnalysis/index.vue")
      },
      {
        path: "fileDetails",
        name: "FileDetails",
        meta: { title: "政策分析" },
        component: () => import("@/views/policyAnalysis/fileDetails.vue")
      },
      {
        path: "policyDetails",
        name: "PolicyDetails",
        meta: { title: "政策分析" },
        component: () => import("@/views/policyAnalysis/policyDetails.vue")
      },
      {
        path: "taxTypeDetails",
        name: "TaxTypeDetails",
        meta: { title: "税种分析" },
        component: () => import("@/views/policyAnalysis/taxTypeDetails.vue")
      },
      {
        path: "taxTypeDetail",
        name: "TaxTypeDetail",
        meta: { title: "税种分析" },
        component: () => import("@/views/policyAnalysis/taxTypeDetail.vue")
      },
      {
        path: "appealNumDrill",
        name: "AppealNumDrill",
        meta: {
          title: "政策分析"
        },
        component: () => import("@/views/policyAnalysis/appealNumDrill.vue")
      },
      {
        path: "appealNumDetails",
        name: "AppealNumDetails",
        meta: {
          title: "政策分析"
        },
        component: () => import("@/views/policyAnalysis/appealNumDetails.vue")
      },
      {
        path: "complainReport",
        name: "ComplainReport",
        meta: {
          title: "投诉举报",
          key: moduleList.srfx.tsjb.self
        },
        component: () => import("@/views/complainReport/index2.vue")
      },
      {
        path: "complainReportMain",
        name: "ComplainReportMain",
        meta: {
          title: "投诉举报详情"
        },
        component: () => import("@/views/complainReport/complainReportMain.vue")
      },
      {
        path: "qualityTesting",
        name: "QualityTesting",
        meta: {
          title: "智能质检",
          key: moduleList.srfx.fmal.self
        },
        component: () => import("@/views/qualityTesting/index.vue")
      },
      {
        path: "peopleReview",
        name: "PeopleReview",
        meta: {
          title: "智能质检"
        },
        component: () => import("@/views/qualityTesting/peopleReview.vue")
      },
      {
        path: "seats",
        name: "Seats",
        meta: {
          title: "智能质检"
        },
        component: () => import("@/views/qualityTesting/seats.vue")
      },
      {
        path: "seatList",
        name: "SeatList",
        meta: {
          title: "智能质检"
        },
        component: () => import("@/views/qualityTesting/seatList.vue")
      },
      {
        path: "sessionListPage",
        name: "SessionListPage",
        meta: {
          title: "智能质检"
        },
        component: () => import("@/views/qualityTesting/sessionListPage.vue")
      },
      {
        path: "intelligentAnalysis",
        name: "IntelligentAnalysis",
        meta: { title: "融合分析", key: moduleList.rhfx },
        component: () => import("@/views/intelligentAnalysis/index.vue")
      },
      {
        path: "wsxb/history",
        name: "WsxbHistory",
        meta: {
          title: "按历史诉求研判",
          key: moduleList.wsxb.asq.self
        },
        component: () => import("@/views/wsxbNew/history/index.vue")
      },
      {
        path: "wsxb/history/detail",
        name: "WsxbHistoryDetail",
        meta: {
          title: "按历史诉求研判"
        },
        component: () => import("@/views/wsxbNew/history/detail.vue")
      },
      {
        path: "wsxb/history/prejudge",
        name: "WsxbHistoryPrejudge",
        meta: {
          title: "按历史诉求研判"
        },
        component: () => import("@/views/wsxbNew/history/prejudge.vue")
      },
      {
        path: "wsxb/history/report",
        name: "WsxbHistoryReport",
        meta: {
          title: "按历史诉求研判"
        },
        component: () => import("@/views/wsxbNew/history/report.vue")
      },
      {
        path: "wsxb/policy",
        name: "WsxbPolicy",
        meta: {
          title: "按政策研判",
          key: moduleList.wsxb.azc.self
        },
        component: () => import("@/views/wsxbNew/policy/index.vue")
      },
      {
        path: "wsxb/policy/detail",
        name: "WsxbPolicyDetail",
        meta: {
          title: "政策详情"
        },
        component: () => import("@/views/wsxbNew/policy/policyDetail.vue")
      },
      {
        path: "wsxb/policy/prejudge",
        name: "WsxbPolicePrejudge",
        meta: {
          title: "按政策诉求研判"
        },
        component: () => import("@/views/wsxbNew/policy/prejudge.vue")
      },
      {
        path: "wsxb/policy/report",
        name: "WsxbPolicyReport",
        meta: {
          title: "按政策研判生成推送策略"
        },
        component: () => import("@/views/wsxbNew/policy/report.vue")
      },
      {
        path: "/clustering",
        name: "Clustering",
        meta: {
          title: "实时聚类（beta）",
          key: moduleList.ksfx.ssjl.self
        },
        component: () => import("@/views/clustering/index.vue")
      },
      {
        path: "/qa",
        name: "Qa",
        meta: {
          title: "政策搜索",
          key: moduleList.ksfx.zcwd
        },
        component: () => import("@/views/qa/index.vue")
      }
    ]
  }
];

export const open = [
  {
    path: "/open",
    name: "Mobile",
    meta: {
      title: "诉求预判推送"
    },
    children: [
      {
        path: "wsxb/history/prejudge",
        name: "OpenWsxbHistoryPrejudge",
        meta: {
          title: "按历史诉求研判"
        },
        component: () => import("@/views/open/prejudge/index.vue")
      }
    ]
  }
];

export const notFound = [
  {
    path: "/:pathMatch(.*)",
    name: "NotFound",
    meta: { title: "404", auth: false },
    component: () => import("@/views/404/index.vue")
  }
];
