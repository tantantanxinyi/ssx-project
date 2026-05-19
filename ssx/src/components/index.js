import AppContainer from "./app-container/index.vue";
import AppContainerNew from "./app-container/new.vue";
import AppHotSearch from "./app-hot-search/index.vue";
//import AppMenuList from "./app-menu-list/index.vue";
import AppLeftPanel from "./app-left-panel/index.vue";
import AppRightPanel from "./app-right-panel/index.vue";
import AppSortTag from "./app-sort-tag/index.vue";
import AppSortTagGroup from "./app-sort-tag-group/index.vue";
import AppPopover from "./app-popover/index.vue";
import AppTimePopover from "./app-popover/time.vue";
import AppAreaPopover from "./app-popover/area.vue";
import AppAreaFormatPopover from "./app-popover/areaFormat.vue";
import AppKeywordsPopover from "./app-popover/keywords.vue";
import AppSelectPopover from "./app-popover/select.vue";
import AppLabelPopover from "./app-popover/label.vue";
import AppAreaTreeSelect from "./app-popover/areaTreeSelect.vue";
import AppLabelSelect from "./app-label-select/index.vue";
import AppPageList from "./app-page-list/index.vue";
import AppAnalysisBtns from "./app-analysis-btns/index.vue";
import AppAi from "./app-ai/index.vue";
import AppDialog from "./app-dialog/index.vue";
import AppOverview from "./app-overview/index.vue";
import AppTrendTimelineChart from "./app-trend-timeline-chart/index.vue";
import AppTrackBar from "./app-track-bar/index.vue";
import AppPanel from "./app-panel/index.vue";
import AppTable from "./app-table/index.vue";
import AppTableColumn from "./app-table/column.vue";
import AppTabs from "./app-tabs/index.vue";
import AppTabPane from "./app-tabs/pane.vue";
import AppLabelMap from "./app-label-map/index.vue";
import AppEmpty from "./app-empty/index.vue";
import AppTimeSelect from "./app-time-select/index.vue";
import AppTimeRange from "./app-time-range/index.vue";
import AppRowCount from "./app-row-count/index.vue";
import AppCircleCount from "./app-circle-count/index.vue";
import AppTextarea from "./app-textarea/index.vue";
import AppLabelValue from "./app-label-value/index.vue";
import AppChartPanel from "./app-chart-panel/index.vue";
import AppEchartsPie from "./app-echarts/pie.vue";
import AppEchartsBar from "./app-echarts/bar.vue";
import AppEchartsLine from "./app-echarts/line.vue";
import AppDataOverview from "./app-data-overview/index.vue";
import AppEchartsMap from "./app-echarts/map.vue";
import AppEchartsLinesMap from "./app-echarts/linesMap.vue";
import AppEchartsScatterMap from "./app-echarts/scatterMap.vue";
import AppReport from "./app-report/index.vue";
import AppReportItem from "./app-report/item.vue";
import AppLoading from "./app-loading/index.vue";
import AppChartOverview from "./app-data-overview/chart-overview.vue";
import AppBhl from "./app-bhl/index.vue";
import AppMarked from "./app-marked/index.vue";
import AppAudio from "./app-audio/index.vue";
import AppChat from "./app-chat/index.vue";
import AppAiAnswer from "./app-ai-answer/index.vue";
import AppEllipsis from "./app-ellipsis/index.vue";
import AppUser from "./app-user/index.vue";
import AppMarkedReport from "./app-marked-report/index.vue";
import AppMobileContainer from "./app-mobile-container/index.vue";
import AppVideo from "./app-video/index.vue";
import AppUpload from "./app-upload/index.vue";
import AppTaxBureauTree from "./app-tax-bureau-tree/index.vue";
import AppTitle from "./app-title/index.vue";
import AppMarkedTextarea from "./app-marked-textarea/index.vue";
import AppClusteringMap from "./app-clustering-map/index.vue";
import AppLabelClusteringMap from "./app-label-map/clustering.vue";
import AppDateLinePanel from "./app-date-line-panel/index.vue";
import AppTimeline from "./app-timeline/index.vue";
import AppSteps from "./app-steps/index.vue";
import AppFlatTable from "./app-flat-table/index.vue";
const components = {
  AppContainer,
  AppContainerNew,
  AppHotSearch,
  //AppMenuList,
  AppLeftPanel,
  AppRightPanel,
  AppSortTag,
  AppSortTagGroup,
  AppPopover,
  AppTimePopover,
  AppAreaPopover,
  AppAreaFormatPopover,
  AppLabelSelect,
  AppPageList,
  AppAnalysisBtns,
  AppAi,
  AppDialog,
  AppOverview,
  AppTrendTimelineChart,
  AppTrackBar,
  AppPanel,
  AppTable,
  AppTableColumn,
  AppKeywordsPopover,
  AppTabs,
  AppTabPane,
  AppLabelMap,
  AppEmpty,
  AppTimeSelect,
  AppTimeRange,
  AppRowCount,
  AppCircleCount,
  AppTimeRange,
  AppTextarea,
  AppSelectPopover,
  AppAreaTreeSelect,
  AppLabelValue,
  AppChartPanel,
  AppLabelPopover,
  AppEchartsPie,
  AppEchartsBar,
  AppEchartsLine,
  AppEchartsMap,
  AppReport,
  AppReportItem,
  AppLoading,
  AppDataOverview,
  AppEchartsLinesMap,
  AppEchartsScatterMap,
  AppChartOverview,
  AppBhl,
  AppMarked,
  AppAudio,
  AppChat,
  AppAiAnswer,
  AppEllipsis,
  AppUser,
  AppMarkedReport,
  AppMobileContainer,
  AppVideo,
  AppUpload,
  AppTaxBureauTree,
  AppTitle,
  AppMarkedTextarea,
  AppClusteringMap,
  AppLabelClusteringMap,
  AppDateLinePanel,
  AppTimeline,
  AppSteps,
  AppFlatTable
};

const camelToKebab = (camelCaseStr) => {
  return camelCaseStr.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
};

export default {
  install(Vue) {
    Object.keys(components).forEach((key) => {
      Vue.component(camelToKebab(key), components[key]);
    });
  }
};
