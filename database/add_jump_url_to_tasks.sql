-- =============================================
-- 为 tasks 表添加 jump_url 字段
-- 功能: 支持任务跳转链接配置
-- =============================================

USE jifen;

-- 添加 jump_url 字段
ALTER TABLE `tasks` 
ADD COLUMN `jump_url` VARCHAR(500) DEFAULT NULL COMMENT '跳转链接' 
AFTER `icon`;

-- 验证字段添加
DESC tasks;

SELECT '✅ jump_url 字段已成功添加到 tasks 表' AS result;
