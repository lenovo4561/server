-- 添加页面停留时长字段到 tasks 表
-- 执行时间: 2025-10-21

USE jifen;

-- 检查字段是否已存在
SET @exist := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
               WHERE TABLE_SCHEMA = 'jifen' 
               AND TABLE_NAME = 'tasks' 
               AND COLUMN_NAME = 'page_duration');

-- 如果字段不存在则添加
SET @sql := IF(@exist = 0,
    'ALTER TABLE `tasks` ADD COLUMN `page_duration` INT UNSIGNED NULL DEFAULT NULL COMMENT ''页面停留时长(秒)，用于验证用户是否完成任务'' AFTER `jump_url`',
    'SELECT ''字段 page_duration 已存在，跳过创建'' AS message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 查看表结构
DESC tasks;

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
  AND TABLE_NAME = 'tasks'
  AND COLUMN_NAME = 'page_duration';
