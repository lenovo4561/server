-- 给 reward_callbacks 表添加新字段

-- 1. 任务总次数
ALTER TABLE `reward_callbacks` 
ADD COLUMN `task_total_count` INT NOT NULL DEFAULT 0 COMMENT '任务总次数' AFTER `reward_points`;

-- 2. 任务已完成次数
ALTER TABLE `reward_callbacks` 
ADD COLUMN `task_completed_count` INT NOT NULL DEFAULT 0 COMMENT '任务已完成次数' AFTER `task_total_count`;

-- 3. 当前时间戳（毫秒）
ALTER TABLE `reward_callbacks` 
ADD COLUMN `callback_timestamp` BIGINT NOT NULL DEFAULT 0 COMMENT '回调时间戳(毫秒)' AFTER `task_completed_count`;

-- 4. 时区
ALTER TABLE `reward_callbacks` 
ADD COLUMN `timezone` VARCHAR(50) NOT NULL DEFAULT 'Asia/Shanghai' COMMENT '时区' AFTER `callback_timestamp`;

-- 查看表结构
DESCRIBE `reward_callbacks`;
