-- 为 tasks 表添加 i18n_content 字段
-- 用于存储国际化文案的 JSON 数据

USE jifen;

-- 添加 i18n_content 字段
ALTER TABLE `tasks`
ADD COLUMN `i18n_content` TEXT NULL COMMENT '国际化文案 JSON格式' AFTER `description`;

-- 查看表结构
DESC tasks;

-- 示例数据格式
-- i18n_content 字段存储的 JSON 格式：
-- {
--   "zh_TW": "繁體中文描述",
--   "es": "Descripción en español",
--   "pt": "Descrição em português",
--   "th": "คำอธิบายภาษาไทย",
--   "hi": "हिंदी विवरण",
--   "id": "Deskripsi bahasa Indonesia",
--   "ja": "日本語の説明",
--   "ko": "한국어 설명"
-- }
