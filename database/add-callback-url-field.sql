-- 添加回调地址字段到 apps 表
-- 执行时间: 2025-10-21

USE jifen;

-- 检查字段是否已存在
SET @exist := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_SCHEMA = 'jifen' 
               AND TABLE_NAME = 'apps' 
               AND COLUMN_NAME = 'callback_url');

-- 如果字段不存在则添加（在 icon_url 之后）
SET @sql := IF(@exist = 0,
    'ALTER TABLE `apps` ADD COLUMN `callback_url` VARCHAR(500) NULL DEFAULT NULL COMMENT ''回调地址，用于任务完成后通知应用'' AFTER `icon_url`',
    'SELECT ''字段 callback_url 已存在，跳过创建'' AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 查看表结构
DESC apps;

-- 验证字段是否存在
SELECT 
  COLUMN_NAME,
  COLUMN_TYPE,
  IS_NULLABLE,
  COLUMN_DEFAULT,
  COLUMN_COMMENT
FROM 
  INFORMATION_SCHEMA.COLUMNS
WHERE 
  TABLE_SCHEMA = 'jifen'
  AND TABLE_NAME = 'apps'
  AND COLUMN_NAME IN ('icon_url', 'callback_url', 'app_key');
