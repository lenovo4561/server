-- 检查 tasks 表中是否存在 page_duration 字段
USE jifen;

-- 查询表结构
DESC tasks;

-- 查询特定字段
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
