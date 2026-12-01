#!/usr/bin/env bash
# ci/sha_app_kh.sh — in SHA main hiện tại của APP-KH (chỉ ĐỌC kho công khai). Chat viết 01.12 (trả lời Câu hỏi 1 IOS-1).
set -euo pipefail
git ls-remote https://github.com/tuquyduong/APP-KH refs/heads/main | cut -f1
