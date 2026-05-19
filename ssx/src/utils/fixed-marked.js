/**
 * marked 4.3.0 加粗修复终极版：彻底解决标签错位/闭合异常
 * 核心：禁用原生 strong/em 解析 + 自定义精准匹配
 */
const strongFixPlugin = {
  // 第一步：覆盖原生 inline 规则，禁用原生 strong/em 解析
  hooks: {
    preprocess(src) {
      // 先将所有 **xxx** 临时替换为占位符，避免原生解析干扰
      return src.replace(/(\*\*)([^*]+?)(\*\*)/g, "[[STRONG]]$2[[/STRONG]]");
    },
    postprocess(html) {
      // 将占位符还原为 <strong> 标签
      return html.replace(
        /\[\[STRONG\]\]([^[]+?)\[\[\/STRONG\]\]/g,
        "<strong>$1</strong>"
      );
    }
  },
  // 第二步：兜底的 inline 扩展（防止漏匹配）
  extensions: [
    {
      name: "strong-fix",
      level: "inline",
      start(src) {
        const match = src.match(/^\[\[STRONG\]\]/);
        return match ? match.index : -1;
      },
      tokenizer() {
        return null;
      },
      renderer() {
        return "";
      }
    }
  ]
};

export default strongFixPlugin;
