-- 验证 i18n_content 字段是否已添加到 tasks 表
USE jifen;

-- 查看 tasks 表结构
DESC tasks;

-- 如果字段不存在，则添加
-- ALTER TABLE tasks ADD COLUMN i18n_content TEXT NULL COMMENT '国际化文案 JSON格式' AFTER description;
