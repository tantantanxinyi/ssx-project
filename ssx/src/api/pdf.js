import { post } from "@/utils/request";

export const convertHtmlReport = (html, type) => {
  return post(
    "/convert",
    {
      htmlContent: html,
      type: type
    },
    {
      baseURL: "/htmlConvert",
      responseType: "blob"
    }
  );
};
