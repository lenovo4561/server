-- 添加任务进度相关字段到 tasks 表

-- 1. 检查并添加 target_count 字段（如果不存在）
ALTER TABLE `tasks` 
ADD COLUMN IF NOT EXISTS `target_count` int NOT NULL DEFAULT '1' COMMENT '最大目标次数' AFTER `reward_points`;

-- 2. 添加 progress 字段
ALTER TABLE `tasks` 
ADD COLUMN IF NOT EXISTS `progress` int NOT NULL DEFAULT '0' COMMENT '任务当前进度' AFTER `target_count`;

-- 更新说明
-- target_count: 任务的目标完成次数（例如：阅读5篇文章）
-- progress: 任务的全局完成进度，每次有用户完成任务时，此字段会自动增加
-- 与 target_count 配合使用，可以显示任务完成情况，如 "阅读文章 (3/5)"
