import { ref } from "vue";
import { send, stopOutPut } from "@/hooks/useWebsocket";
const formatText = (text) => {
  //移除 [^1^] 和 [^2^] 标记
  let newText = text.replace(/\[\^\d+\^\]/g, "");
  //将所有 \n 替换为 \n\n  使marked.js 强制使用p标签，否则会使用br换行
  //newText = newText.replace(/\n/g, "\n\n");
  return newText;
};
export const useAi = (
  template,
  type = 1,
  callback,
  errorCallback,
  useThinking = false //默认不返回思考
) => {
  const loading = ref(true);
  const finished = ref(false);
  const error = ref(false);
  const errorMessage = ref("");
  const content = ref([]);
  const reasoningContent = ref([]);
  const sending = ref(false);
  stopOutPut();
  console.log(template);
  send(
    template,
    (res) => {
      const { header, content: txt, reasoningContent: rtext } = res;
      const { code, message, status } = header;
      //异常
      if (code !== 0) {
        loading.value = false;
        error.value = true;
        errorMessage.value = message;
        sending.value = false;
        stopOutPut();
        if (errorCallback) {
          errorCallback(message);
        }
      } else {
        loading.value = false;
        sending.value = true;
        if (rtext) {
          reasoningContent.value.push(formatText(rtext));
        }
        if (txt) {
          //内容
          content.value.push(formatText(txt));
        }

        //结束
        if (status === 2) {
          console.log(content.value.join(""));
          finished.value = true;
          sending.value = false;
          stopOutPut();
          if (callback) {
            callback(content.value, header);
          }
        }
      }
    },
    type,
    () => {
      loading.value = false;
      error.value = true;
      errorMessage.value = "连接websocket异常";
      stopOutPut();
      if (errorCallback) {
        errorCallback(errorMessage.value);
      }
    },
    useThinking
  );

  const stop = () => {
    finished.value = true;
    sending.value = false;
    stopOutPut();
  };

  const abort = () => {
    //保留finished和content状态，类似于pause，只是无法恢复
    sending.value = false;
    stopOutPut();
  };

  const reset = () => {
    content.value = [];
    reasoningContent.value = [];
    finished.value = false;
    error.value = false;
    errorMessage.value = "";
    loading.value = true;
    sending.value = false;
  };

  return {
    loading,
    sending,
    finished,
    error,
    errorMessage,
    content,
    reasoningContent,
    stop,
    abort,
    reset
  };
};
