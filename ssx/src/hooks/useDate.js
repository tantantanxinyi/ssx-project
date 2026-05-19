/*
 * @Author: 张婷婷
 * @Date: 2024-06-28 11:22:35
 * @Description:使用日期的组合式 API
 * @LastEditors: 张婷婷
 * @LastEditTime: 2024-07-16 16:19:19
 */

import moment from "moment";

/**
 * 使用日期的组合式 API
 */
export const useDate = (format = "YYYY-MM-DD") => {
  const currentDay = moment(new Date()).format(format);

  /**当天 */
  const today = [
    moment(moment(currentDay).format("YYYY-MM-DD")).endOf("day").format(format),
    moment(moment(currentDay).format("YYYY-MM-DD")).endOf("day").format(format)
  ];

  /** 一周内 */
  const nearSevenDays = [
    moment(moment(currentDay).subtract(6, "days").format(format))
      .startOf("day")
      .format(format),
    moment(moment(currentDay).format("YYYY-MM-DD")).endOf("day").format(format)
  ];

  /**一个月内 */
  const nearMonth = [
    moment(
      moment(currentDay).subtract(1, "month").add(1, "days").format(format)
    )
      .startOf("day")
      .format(format),
    moment(moment(currentDay).format("YYYY-MM-DD")).endOf("day").format(format)
  ];

  /**一年内 */
  const nearYear = [
    moment(
      moment(currentDay).subtract(1, "years").add(1, "days").format(format)
    )
      .startOf("day")
      .format(format),
    moment(moment(currentDay).format("YYYY-MM-DD")).endOf("day").format(format)
  ];

  /** 半年内 */
  const nearHalfYear = [
    //离谱
    moment(moment(currentDay).subtract(6, "months").format("YYYY-MM-01"))
      .startOf("day")
      .format(format),
    moment(moment(currentDay).format("YYYY-MM-DD")).endOf("day").format(format)
  ];

  const currentWeek = [
    moment(moment(currentDay).startOf("isoWeek").format(format))
      .startOf("day")
      .format(format),
    today[1]
  ];

  const currentMonth = [
    moment(moment(currentDay).startOf("month").format(format))
      .startOf("day")
      .format(format),
    today[1]
  ];

  const currentYear = [
    moment(moment(currentDay).startOf("year").format(format))
      .startOf("day")
      .format(format),
    today[1]
  ];

  const nearThreeMonthBeforeTwoMonth = [
    moment(moment(currentDay).subtract(5, "months").format(format))
      .startOf("day")
      .format(format),
    moment(moment(currentDay).subtract(2, "months").format(format))
      .startOf("day")
      .format(format)
  ];
  return {
    nearMonth,
    nearYear,
    nearSevenDays,
    today,
    nearHalfYear,
    currentWeek,
    currentMonth,
    currentYear,
    nearThreeMonthBeforeTwoMonth
  };
};

export const defaultTimeRange = () => {
  const [start, end] = useDate().nearYear;
  return {
    startTime: start,
    endTime: end
  };
};
