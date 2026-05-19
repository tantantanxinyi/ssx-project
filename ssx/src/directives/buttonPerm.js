import { addClass } from "@/utils";
import { hasMenuPerm } from "@/utils/perm";
export default {
  mounted(el, { value }) {
    const flag = hasMenuPerm(value);
    if (!flag) {
      //利用clone消除元素的事件监听
      // 只会拷贝 行内事件
      const clone = el.cloneNode(true);
      clone.setAttribute("disabled", true);
      if (el.tagName === "A") {
        clone.setAttribute("href", "javascript:;");
      }
      const parentNode = el.parentNode;
      parentNode.insertBefore(clone, el);
      parentNode.removeChild(el);
      addClass(clone, "prem-disabled");
    }
  }
};
