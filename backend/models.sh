#!/bin/sh
set -eu
mkdir -p private
chmod 700 private
fetch() {
  if [ ! -f "private/$1" ]; then
    curl -fL --retry 3 "$2" -o "private/$1.part"
    echo "$3  private/$1.part" | shasum -a 256 -c -
    mv "private/$1.part" "private/$1"
  fi
  echo "$3  private/$1" | shasum -a 256 -c -
}
fetch base.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin 60ed5bc3dd14eea856493d334349b405782ddcaf0028d4b5df4088345fba2efe
fetch summary.gguf https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf 6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e
