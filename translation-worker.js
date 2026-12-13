import { env, pipeline } from "./vendor/transformers/transformers.min.js";

env.allowLocalModels = true;
env.allowRemoteModels = false;
env.localModelPath = new URL("./models/", self.location.href).href;
env.backends.onnx.wasm.wasmPaths = new URL("./vendor/transformers/", self.location.href).href;
env.backends.onnx.wasm.numThreads = 1;

let translatorPromise;
let queue = Promise.resolve();

self.addEventListener("message", (event) => {
  const { id, text } = event.data;
  queue = queue.then(async () => {
    try {
      if (!translatorPromise) {
        translatorPromise = pipeline("translation", "Xenova/opus-mt-zh-en", {
          dtype: "q8",
          progress_callback: (progress) => {
            if (progress.status === "progress" && Number.isFinite(progress.progress)) {
              self.postMessage({ id, progress: Math.round(progress.progress) });
            }
          },
        });
      }
      const translator = await translatorPromise;
      if (text === null) {
        self.postMessage({ id, status: "ready" });
        return;
      }
      self.postMessage({ id, status: "translating" });
      const result = await translator(text, { max_new_tokens: 80 });
      if (!result[0]?.translation_text) throw new Error("翻译模型没有返回结果");
      self.postMessage({ id, translation: result[0].translation_text });
    } catch (error) {
      translatorPromise = null;
      self.postMessage({ id, error: error.message || String(error) });
    }
  });
});
