import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import legacy from "@vitejs/plugin-legacy";
import topLevelAwait from "vite-plugin-top-level-await";

import path from "path";
export default ({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const base = env.VITE_APP_BASE;
  return defineConfig({
    base,
    plugins: [
      vue(),
      topLevelAwait({
        promiseExportName: "__tla",
        promiseImportName: (i) => `__tla_${i}`
      }),
      legacy({
        targets: [
          "chrome >= 64",
          "firefox >= 67",
          "safari >= 12",
          "edge >= 79"
        ],
        additionalLegacyPolyfills: ["regenerator-runtime/runtime"],
        polyfills: [
          "es.array.at",
          "es.array.find",
          "es.array.includes",
          "es.array.find-index",
          "es.object.assign",
          "es.promise",
          "es.string.includes",
          "es.symbol",
          "es.object.to-string",
          "es.array.iterator",
          "es.string.iterator",
          "es.regexp.to-string"
        ],
        renderLegacyChunks: true,
        modernPolyfills: true
      })
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src")
      },
      extensions: [".mjs", ".js", ".ts"]
    },
    server: {
      host: true,
      open: true,
      port: 5176,
      hmr: true,
      proxy: {
        "/platform": {
          target: "http://172.37.18.69:9092",
          //target: "http://172.37.18.101:9092",
          changeOrigin: true
        },
        "/htmlConvert/convert": {
          //target: "http://172.37.18.75:13111",
          target: "http://192.168.220.46:13111",
          changeOrigin: true
        },
        "/platform/openapi": {
          target: "https://chatdoc.xfyun.cn",
          changeOrigin: true,
          pathRewrite: {
            "^/platform/openapi": "/openapi"
          }
        }
      }
    },
    esbuild: {
      target: "es2020"
    },
    build: {
      assetsDir: "static",
      minify: "terser",
      chunkSizeWarningLimit: 1000,
      terserOptions: {
        compress: {
          //pure_funcs: ["console.log"],
          drop_debugger: true
        }
      },
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules")) {
              // Element Plus 相关 - 需要在 Vue 之前判断，因为 @element-plus/icons-vue 同时包含两者
              if (id.includes("element-plus")) {
                return "element-vendor";
              }
              // Vue 相关
              if (id.includes("vue") || id.includes("@vue")) {
                return "vue-vendor";
              }
              // Lodash 相关
              if (id.includes("lodash")) {
                return "lodash-vendor";
              }
              // ECharts 相关
              if (id.includes("echarts")) {
                return "echarts-vendor";
              }
              // 其他大的依赖
              if (id.includes("dayjs")) {
                return "dayjs-vendor";
              }
              if (id.includes("axios")) {
                return "axios-vendor";
              }
              // 默认 vendor
              return "vendor";
            }
          }
        }
      }
    }
  });
};
