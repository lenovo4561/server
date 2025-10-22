-- =============================================
-- 积分墙系统数据库设计
-- 数据库名称: jifen
-- 功能：任务中心、积分管理、签到、广告任务
-- =============================================

USE jifen;

-- 1. 任务类型表 (task_types)
DROP TABLE IF EXISTS `task_types`;
CREATE TABLE `task_types` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '任务类型ID',
  `name` VARCHAR(50) NOT NULL UNIQUE COMMENT '任务类型名称',
  `code` VARCHAR(50) NOT NULL UNIQUE COMMENT '任务类型编码',
  `icon` VARCHAR(100) DEFAULT NULL COMMENT '图标',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '描述',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务类型表';

-- 2. 任务表 (tasks)
DROP TABLE IF EXISTS `tasks`;
CREATE TABLE `tasks` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '任务ID',
  `task_type_id` INT UNSIGNED NOT NULL COMMENT '任务类型ID',
  `title` VARCHAR(100) NOT NULL COMMENT '任务标题',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '任务描述',
  `i18n_content` TEXT DEFAULT NULL COMMENT '国际化文案(JSON格式)',
  `icon` VARCHAR(100) DEFAULT NULL COMMENT '任务图标',
  `reward_points` INT NOT NULL DEFAULT 0 COMMENT '奖励积分',
  `target_count` INT NOT NULL DEFAULT 1 COMMENT '目标完成次数',
  `daily_limit` INT DEFAULT NULL COMMENT '每日完成次数限制(NULL表示不限制)',
  `total_limit` INT DEFAULT NULL COMMENT '总完成次数限制(NULL表示不限制)',
  `is_newbie` TINYINT NOT NULL DEFAULT 0 COMMENT '是否新手任务：0-否 1-是',
  `require_login` TINYINT NOT NULL DEFAULT 0 COMMENT '是否需要登录：0-否 1-是',
  `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级(数字越大优先级越高)',
  `start_time` DATETIME DEFAULT NULL COMMENT '开始时间',
  `end_time` DATETIME DEFAULT NULL COMMENT '结束时间',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-下架 1-上架',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `extra_config` JSON DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_task_type` (`task_type_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_is_newbie` (`is_newbie`),
  INDEX `idx_priority` (`priority`),
  FOREIGN KEY (`task_type_id`) REFERENCES `task_types`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务表';

-- 3. 任务进度里程碑表 (task_milestones)
DROP TABLE IF EXISTS `task_milestones`;
CREATE TABLE `task_milestones` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '里程碑ID',
  `task_id` INT UNSIGNED NOT NULL COMMENT '任务ID',
  `progress_value` INT NOT NULL COMMENT '进度值(如3分钟)',
  `reward_points` INT NOT NULL DEFAULT 0 COMMENT '奖励积分',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '描述',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_task_id` (`task_id`),
  FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务进度里程碑表';

-- 4. 用户积分表 (user_points)
DROP TABLE IF EXISTS `user_points`;
CREATE TABLE `user_points` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `total_points` INT NOT NULL DEFAULT 0 COMMENT '总积分',
  `available_points` INT NOT NULL DEFAULT 0 COMMENT '可用积分',
  `frozen_points` INT NOT NULL DEFAULT 0 COMMENT '冻结积分',
  `used_points` INT NOT NULL DEFAULT 0 COMMENT '已使用积分',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_user_id` (`user_id`),
  INDEX `idx_user_id` (`user_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户积分表';

-- 5. 积分变动记录表 (points_logs)
DROP TABLE IF EXISTS `points_logs`;
CREATE TABLE `points_logs` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `change_type` VARCHAR(20) NOT NULL COMMENT '变动类型：earn-获得 use-使用 freeze-冻结 unfreeze-解冻',
  `change_amount` INT NOT NULL COMMENT '变动金额(正数或负数)',
  `before_points` INT NOT NULL COMMENT '变动前积分',
  `after_points` INT NOT NULL COMMENT '变动后积分',
  `source_type` VARCHAR(50) NOT NULL COMMENT '来源类型：task-任务 signin-签到 ad-广告 exchange-兑换 admin-管理员操作',
  `source_id` INT UNSIGNED DEFAULT NULL COMMENT '来源ID(如任务ID)',
  `remark` VARCHAR(255) DEFAULT NULL COMMENT '备注说明',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_change_type` (`change_type`),
  INDEX `idx_source_type` (`source_type`),
  INDEX `idx_created_at` (`created_at`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分变动记录表';

-- 6. 用户任务完成记录表 (user_task_records)
DROP TABLE IF EXISTS `user_task_records`;
CREATE TABLE `user_task_records` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `task_id` INT UNSIGNED NOT NULL COMMENT '任务ID',
  `progress` INT NOT NULL DEFAULT 0 COMMENT '当前进度',
  `target_count` INT NOT NULL DEFAULT 1 COMMENT '目标次数',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态：0-进行中 1-已完成',
  `reward_points` INT NOT NULL DEFAULT 0 COMMENT '获得积分',
  `completed_at` DATETIME DEFAULT NULL COMMENT '完成时间',
  `date` DATE NOT NULL COMMENT '任务日期(用于每日任务统计)',
  `extra_data` JSON DEFAULT NULL COMMENT '额外数据',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_user_task` (`user_id`, `task_id`),
  INDEX `idx_user_date` (`user_id`, `date`),
  INDEX `idx_status` (`status`),
  INDEX `idx_completed_at` (`completed_at`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户任务完成记录表';

-- 7. 用户任务里程碑记录表 (user_milestone_records)
DROP TABLE IF EXISTS `user_milestone_records`;
CREATE TABLE `user_milestone_records` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
  `user_task_record_id` INT UNSIGNED NOT NULL COMMENT '用户任务记录ID',
  `milestone_id` INT UNSIGNED NOT NULL COMMENT '里程碑ID',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `task_id` INT UNSIGNED NOT NULL COMMENT '任务ID',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态：0-未完成 1-已完成',
  `reward_points` INT NOT NULL DEFAULT 0 COMMENT '奖励积分',
  `completed_at` DATETIME DEFAULT NULL COMMENT '完成时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_user_task_record` (`user_task_record_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_milestone_id` (`milestone_id`),
  FOREIGN KEY (`user_task_record_id`) REFERENCES `user_task_records`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`milestone_id`) REFERENCES `task_milestones`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户任务里程碑记录表';

-- 8. 签到配置表 (signin_configs)
DROP TABLE IF EXISTS `signin_configs`;
CREATE TABLE `signin_configs` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '配置ID',
  `day` INT NOT NULL COMMENT '连续签到天数',
  `reward_points` INT NOT NULL DEFAULT 0 COMMENT '奖励积分',
  `extra_reward` JSON DEFAULT NULL COMMENT '额外奖励(JSON格式)',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_day` (`day`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='签到配置表';

-- 9. 用户签到记录表 (user_signin_records)
DROP TABLE IF EXISTS `user_signin_records`;
CREATE TABLE `user_signin_records` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `signin_date` DATE NOT NULL COMMENT '签到日期',
  `continuous_days` INT NOT NULL DEFAULT 1 COMMENT '连续签到天数',
  `reward_points` INT NOT NULL DEFAULT 0 COMMENT '获得积分',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_user_date` (`user_id`, `signin_date`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_signin_date` (`signin_date`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户签到记录表';

-- 10. 广告配置表 (ad_configs)
DROP TABLE IF EXISTS `ad_configs`;
CREATE TABLE `ad_configs` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '广告ID',
  `name` VARCHAR(100) NOT NULL COMMENT '广告名称',
  `platform` VARCHAR(50) NOT NULL COMMENT '广告平台(如:admob, unity, tencent)',
  `ad_type` VARCHAR(50) NOT NULL COMMENT '广告类型：video-视频 banner-横幅 interstitial-插屏 reward-激励',
  `ad_unit_id` VARCHAR(255) DEFAULT NULL COMMENT '广告单元ID',
  `reward_points` INT NOT NULL DEFAULT 0 COMMENT '观看奖励积分',
  `daily_limit` INT DEFAULT NULL COMMENT '每日观看次数限制',
  `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
  `extra_config` JSON DEFAULT NULL COMMENT '额外配置',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_platform` (`platform`),
  INDEX `idx_ad_type` (`ad_type`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='广告配置表';

-- 11. 用户广告观看记录表 (user_ad_records)
DROP TABLE IF EXISTS `user_ad_records`;
CREATE TABLE `user_ad_records` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `ad_config_id` INT UNSIGNED NOT NULL COMMENT '广告配置ID',
  `task_id` INT UNSIGNED DEFAULT NULL COMMENT '关联任务ID',
  `watch_duration` INT NOT NULL DEFAULT 0 COMMENT '观看时长(秒)',
  `reward_points` INT NOT NULL DEFAULT 0 COMMENT '获得积分',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-未完成 1-已完成',
  `date` DATE NOT NULL COMMENT '观看日期',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_ad_config_id` (`ad_config_id`),
  INDEX `idx_date` (`date`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`ad_config_id`) REFERENCES `ad_configs`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户广告观看记录表';

-- 12. 任务统计表 (task_statistics)
DROP TABLE IF EXISTS `task_statistics`;
CREATE TABLE `task_statistics` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '统计ID',
  `task_id` INT UNSIGNED NOT NULL COMMENT '任务ID',
  `date` DATE NOT NULL COMMENT '统计日期',
  `start_count` INT NOT NULL DEFAULT 0 COMMENT '开始次数',
  `complete_count` INT NOT NULL DEFAULT 0 COMMENT '完成次数',
  `total_points` INT NOT NULL DEFAULT 0 COMMENT '发放总积分',
  `unique_users` INT NOT NULL DEFAULT 0 COMMENT '参与用户数',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_task_date` (`task_id`, `date`),
  INDEX `idx_date` (`date`),
  FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务统计表';

-- =============================================
-- 初始化数据
-- =============================================

-- 插入任务类型
INSERT INTO `task_types` (`name`, `code`, `icon`, `description`, `sort`) VALUES
('新手任务', 'newbie', '🎁', '仅限新用户完成一次', 1),
('每日任务', 'daily', '📅', '每天可以完成', 2),
('广告任务', 'ad', '📺', '观看广告获得奖励', 3),
('视频任务', 'video', '🎬', '观看视频内容', 4),
('阅读任务', 'reading', '📖', '阅读文章内容', 5),
('互动任务', 'interaction', '🎯', '进行互动操作', 6),
('限时任务', 'limited', '⏰', '限时特殊任务', 7);

-- 插入签到配置(7天签到)
INSERT INTO `signin_configs` (`day`, `reward_points`) VALUES
(1, 20),
(2, 30),
(3, 40),
(4, 50),
(5, 60),
(6, 80),
(7, 100);

-- 插入新手任务
INSERT INTO `tasks` (`task_type_id`, `title`, `description`, `icon`, `reward_points`, `target_count`, `total_limit`, `is_newbie`, `require_login`, `priority`, `status`, `sort`) VALUES
(1, '绑定邮箱', '绑定邮箱，保护账号安全', '📧', 20, 1, 1, 1, 1, 10, 1, 1),
(1, '任何账号登录', '完成账号登录', '👤', 150, 1, 1, 1, 0, 10, 1, 2),
(1, '打开系统推送', '开启推送通知，不错过重要消息', '🔔', 15, 1, 1, 1, 1, 10, 1, 3);

-- 插入广告任务
INSERT INTO `tasks` (`task_type_id`, `title`, `description`, `icon`, `reward_points`, `target_count`, `daily_limit`, `is_newbie`, `require_login`, `priority`, `status`, `sort`) VALUES
(3, '看广告最多可领奖励币', '完成看广告任务，获取奖励', '📺', 35, 20, 20, 0, 1, 5, 1, 1),
(5, '访问并阅读你喜欢的内容', '访问并阅读内容', '🔍', 5, 5, 5, 0, 1, 5, 1, 2),
(6, '今日限时任务奖励', '完成今日限时任务', '🎯', 3, 5, 5, 0, 1, 8, 1, 3),
(5, '阅读2篇不同的文章', '阅读不同文章', '📖', 5, 10, 10, 0, 1, 5, 1, 4),
(5, '阅读3篇不同的文章', '阅读不同文章', '📰', 3, 10, 10, 0, 1, 5, 1, 5),
(5, '阅读2篇不同的文章', '阅读不同文章', '📑', 5, 5, 5, 0, 1, 5, 1, 6),
(6, '加载并访问3个页面', '访问不同页面', '🖼️', 5, 5, 5, 0, 1, 5, 1, 7),
(5, '阅读2篇不同的文章', '阅读不同文章', '📄', 5, 5, 5, 0, 1, 5, 1, 8);

-- 插入看短剧任务
INSERT INTO `tasks` (`task_type_id`, `title`, `description`, `icon`, `reward_points`, `target_count`, `daily_limit`, `is_newbie`, `require_login`, `priority`, `status`, `sort`) VALUES
(4, '看短剧领奖励币', '看15分钟最高领195奖励币', '🎬', 195, 1, 1, 0, 1, 9, 1, 0);

-- 获取刚插入的看短剧任务ID并插入里程碑
SET @video_task_id = LAST_INSERT_ID();
INSERT INTO `task_milestones` (`task_id`, `progress_value`, `reward_points`, `description`, `sort`) VALUES
(@video_task_id, 3, 5, '观看3分钟', 1),
(@video_task_id, 5, 10, '观看5分钟', 2),
(@video_task_id, 8, 10, '观看8分钟', 3),
(@video_task_id, 12, 10, '观看12分钟', 4),
(@video_task_id, 15, 10, '观看15分钟', 5);

-- 插入广告配置示例
INSERT INTO `ad_configs` (`name`, `platform`, `ad_type`, `reward_points`, `daily_limit`, `priority`, `status`) VALUES
('激励视频广告', 'admob', 'reward', 10, 20, 1, 1),
('插屏广告', 'admob', 'interstitial', 5, 10, 2, 1);

-- =============================================
-- 查看表结构
-- =============================================
SELECT 'Tables created successfully!' AS status;
SHOW TABLES LIKE '%task%' OR LIKE '%point%' OR LIKE '%signin%' OR LIKE '%ad%';
