#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
runtime_version=3.8.1
model_revision=39d480d52a9ea3065a1f117adfe4dbc55de10e6f
runtime_url="https://cdn.jsdelivr.net/npm/@huggingface/transformers@${runtime_version}"
model_url="https://hf-mirror.com/Xenova/opus-mt-zh-en/resolve/${model_revision}"
model_dir="models/Xenova/opus-mt-zh-en"

mkdir -p vendor/transformers "$model_dir/onnx"

download() {
  url=$1
  destination=$2
  echo "下载 $destination"
  curl --fail --location --silent --show-error --retry 3 --connect-timeout 30 "$url" -o "$destination.part"
  mv "$destination.part" "$destination"
}

for file in transformers.min.js ort-wasm-simd-threaded.jsep.mjs ort-wasm-simd-threaded.jsep.wasm; do
  download "$runtime_url/dist/$file" "vendor/transformers/$file"
done
download "$runtime_url/LICENSE" "vendor/transformers/LICENSE"

for file in config.json generation_config.json tokenizer.json tokenizer_config.json; do
  download "$model_url/$file" "$model_dir/$file"
done
for file in encoder_model_quantized.onnx decoder_model_merged_quantized.onnx; do
  download "$model_url/onnx/$file" "$model_dir/onnx/$file"
done
echo "本地翻译模型准备完成。"
