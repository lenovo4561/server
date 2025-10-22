-- 为 tasks 表添加 i18n_content 字段
USE jifen;

-- 检查字段是否已存在，如果不存在则添加
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'jifen' 
    AND TABLE_NAME = 'tasks' 
    AND COLUMN_NAME = 'i18n_content'
);

-- 如果字段不存在，则添加
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE tasks ADD COLUMN i18n_content TEXT DEFAULT NULL COMMENT ''国际化文案(JSON格式)'' AFTER description;',
    'SELECT ''字段 i18n_content 已存在'' AS message;'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 显示表结构验证
DESC tasks;
