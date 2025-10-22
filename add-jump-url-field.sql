-- 添加 jump_url 字段到 tasks 表
USE jifen;

ALTER TABLE tasks 
ADD COLUMN jump_url VARCHAR(500) DEFAULT NULL COMMENT '跳转链接' 
AFTER icon;

-- 验证字段添加
DESC tasks;

SELECT '✅ jump_url 字段已成功添加' AS result;
