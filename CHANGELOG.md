# Changelog

## [Unreleased]

## [v1.0.0] - 2026-04-15
### Added
- content.js：頁面滾動觸發 lazy load，進度回傳給 popup
- content.js：掃描所有 `<img>`，過濾 < 100×100 px，去重，上限 100 張
- background.js：fetch 圖片 + JSZip 打包 + base64 data URL 下載（繞過 MV3 blob URL 限制）
- popup：4 欄縮圖 grid，點縮圖開新分頁預覽原圖
- popup：掃描進度條（顯示滾動百分比）
- popup：Re-scan 重新掃描按鈕
- 檔案命名格式：`YYYYMMDD_HHMMSS_NNN.ext`，zip 名稱含 timestamp
- host_permissions `<all_urls>` 繞過跨域圖片 fetch 限制
