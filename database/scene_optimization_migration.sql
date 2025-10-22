-- =============================================
-- 积分墙系统 - 场景化优化迁移脚本
-- 创建时间: 2025-10-19
-- 说明: 新增场景表及关系表,实现积分墙-场景-任务的三层架构
-- =============================================

USE `jifen`;

-- =============================================
-- 1. 创建场景定义表 (scenes)
-- =============================================
DROP TABLE IF EXISTS `scenes`;
CREATE TABLE `scenes` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '场景ID',
  `app_id` INT UNSIGNED NOT NULL COMMENT '所属应用ID',
  `code` VARCHAR(50) NOT NULL COMMENT '场景编码:app_launch|main_menu|after_level|store|settings|custom',
  `name` VARCHAR(100) NOT NULL COMMENT '场景名称',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '场景描述',
  `icon` VARCHAR(100) DEFAULT NULL COMMENT '场景图标',
  
  -- 触发条件
  `trigger_condition` JSON DEFAULT NULL COMMENT '触发条件(如:{"user_level":">=10","vip_level":">=1"})',
  `trigger_frequency` VARCHAR(50) DEFAULT 'always' COMMENT '触发频率:always-每次 once-仅一次 daily-每日一次',
  
  -- 展示设置
  `display_type` VARCHAR(50) DEFAULT 'popup' COMMENT '展示类型:popup-弹窗 embedded-嵌入 fullscreen-全屏',
  `auto_close_delay` INT DEFAULT NULL COMMENT '自动关闭延迟(秒,NULL表示不自动关闭)',
  
  -- 优先级和状态
  `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级(数字越大优先级越高)',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态:0-禁用 1-启用',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  
  -- 时间范围
  `valid_from` DATETIME DEFAULT NULL COMMENT '生效开始时间',
  `valid_to` DATETIME DEFAULT NULL COMMENT '生效结束时间',
  
  -- 额外配置
  `extra_config` JSON DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE KEY `uk_app_code` (`app_id`, `code`),
  INDEX `idx_app_id` (`app_id`),
  INDEX `idx_code` (`code`),
  INDEX `idx_status` (`status`),
  INDEX `idx_priority` (`priority`),
  FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='场景定义表';

-- =============================================
-- 2. 创建积分墙-场景关系表 (offerwall_scene_relations)
-- =============================================
DROP TABLE IF EXISTS `offerwall_scene_relations`;
CREATE TABLE `offerwall_scene_relations` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '关系ID',
  `offerwall_config_id` INT UNSIGNED NOT NULL COMMENT '积分墙配置ID',
  `scene_id` INT UNSIGNED NOT NULL COMMENT '场景ID',
  
  -- 展示配置
  `display_count` INT NOT NULL DEFAULT 10 COMMENT '该场景显示任务数量',
  `display_strategy` VARCHAR(50) DEFAULT 'priority' COMMENT '展示策略:priority-优先级 random-随机 rotation-轮播',
  
  -- 刷新设置
  `auto_refresh` TINYINT NOT NULL DEFAULT 0 COMMENT '自动刷新:0-否 1-是',
  `refresh_interval` INT DEFAULT NULL COMMENT '刷新间隔(秒)',
  
  -- 排序和状态
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态:0-禁用 1-启用',
  
  -- 时间范围
  `valid_from` DATETIME DEFAULT NULL COMMENT '生效开始时间',
  `valid_to` DATETIME DEFAULT NULL COMMENT '生效结束时间',
  
  -- 额外配置
  `extra_config` JSON DEFAULT NULL COMMENT '额外配置(JSON格式)',
  
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE KEY `uk_offerwall_scene` (`offerwall_config_id`, `scene_id`),
  INDEX `idx_offerwall_id` (`offerwall_config_id`),
  INDEX `idx_scene_id` (`scene_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`offerwall_config_id`) REFERENCES `offerwall_configs`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`scene_id`) REFERENCES `scenes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分墙-场景关系表';

-- =============================================
-- 3. 创建场景-任务关系表 (scene_task_relations)
-- =============================================
DROP TABLE IF EXISTS `scene_task_relations`;
CREATE TABLE `scene_task_relations` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '关系ID',
  `scene_id` INT UNSIGNED NOT NULL COMMENT '场景ID',
  `task_id` INT UNSIGNED NOT NULL COMMENT '任务ID',
  
  -- 展示配置
  `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级(数字越大越靠前)',
  `weight` INT NOT NULL DEFAULT 1 COMMENT '权重(用于随机展示算法,1-100)',
  `position` INT DEFAULT NULL COMMENT '固定位置(1-N,NULL表示自动排序)',
  
  -- 展示条件
  `display_condition` JSON DEFAULT NULL COMMENT '展示条件(如:{"user_level":">=5","completed_tasks":">=3"})',
  `max_display_times` INT DEFAULT NULL COMMENT '最大展示次数(NULL表示不限制)',
  
  -- 状态和时间
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态:0-禁用 1-启用',
  `valid_from` DATETIME DEFAULT NULL COMMENT '生效开始时间',
  `valid_to` DATETIME DEFAULT NULL COMMENT '生效结束时间',
  
  -- 额外配置
  `extra_config` JSON DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `remark` VARCHAR(255) DEFAULT NULL COMMENT '备注',
  
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE KEY `uk_scene_task` (`scene_id`, `task_id`),
  INDEX `idx_scene_id` (`scene_id`),
  INDEX `idx_task_id` (`task_id`),
  INDEX `idx_priority` (`priority`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`scene_id`) REFERENCES `scenes`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='场景-任务关系表';

-- =============================================
-- 4. 创建用户场景行为记录表 (user_scene_records)
-- =============================================
DROP TABLE IF EXISTS `user_scene_records`;
CREATE TABLE `user_scene_records` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `scene_id` INT UNSIGNED NOT NULL COMMENT '场景ID',
  `offerwall_config_id` INT UNSIGNED DEFAULT NULL COMMENT '积分墙配置ID',
  
  -- 行为类型
  `action_type` VARCHAR(50) NOT NULL COMMENT '行为类型:view-查看 click-点击 close-关闭 complete-完成',
  `stay_duration` INT DEFAULT NULL COMMENT '停留时长(秒)',
  
  -- 关联数据
  `task_clicked` INT UNSIGNED DEFAULT NULL COMMENT '点击的任务ID',
  `task_completed` INT UNSIGNED DEFAULT NULL COMMENT '完成的任务ID',
  
  -- 设备信息
  `device_info` JSON DEFAULT NULL COMMENT '设备信息(JSON格式)',
  `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP地址',
  
  -- 时间
  `date` DATE NOT NULL COMMENT '日期',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_scene_id` (`scene_id`),
  INDEX `idx_date` (`date`),
  INDEX `idx_action_type` (`action_type`),
  INDEX `idx_user_scene_date` (`user_id`, `scene_id`, `date`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`scene_id`) REFERENCES `scenes`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`task_clicked`) REFERENCES `tasks`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`task_completed`) REFERENCES `tasks`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户场景行为记录表';

-- =============================================
-- 5. 修改现有表 - 添加场景相关字段
-- =============================================

-- 5.1 修改 offerwall_configs 表 - 标记positions字段已废弃
ALTER TABLE `offerwall_configs` 
MODIFY COLUMN `positions` JSON DEFAULT NULL COMMENT '【已废弃】请使用offerwall_scene_relations表';

-- 5.2 修改 tasks 表 - 添加默认场景字段(可选)
ALTER TABLE `tasks` 
ADD COLUMN `default_scenes` JSON DEFAULT NULL COMMENT '默认关联场景代码数组["app_launch","main_menu"]' AFTER `app_id`;

-- =============================================
-- 6. 初始化基础场景数据
-- =============================================

-- 6.1 为每个APP创建标准场景(假设app_id=1存在)
INSERT INTO `scenes` (`app_id`, `code`, `name`, `description`, `icon`, `display_type`, `trigger_frequency`, `priority`, `status`, `sort`) VALUES
(1, 'app_launch', '应用启动', '用户打开APP时展示积分墙', '🚀', 'popup', 'daily', 10, 1, 1),
(1, 'main_menu', '主菜单', '主界面菜单中展示积分墙', '🏠', 'embedded', 'always', 8, 1, 2),
(1, 'after_level', '关卡后', '完成游戏关卡后展示积分墙', '🎮', 'popup', 'always', 9, 1, 3),
(1, 'store', '商店', '虚拟商店页面展示积分墙', '🛒', 'embedded', 'always', 7, 1, 4),
(1, 'settings', '设置', '设置页面展示积分墙', '⚙️', 'embedded', 'always', 5, 1, 5),
(1, 'before_exit', '退出前', '用户即将退出应用时展示', '👋', 'popup', 'daily', 6, 1, 6);

-- 6.2 将现有积分墙配置关联到场景
-- 注意: 需要根据实际的offerwall_configs.id进行调整
-- 假设第一个积分墙配置ID=1
INSERT INTO `offerwall_scene_relations` 
(`offerwall_config_id`, `scene_id`, `display_count`, `display_strategy`, `auto_refresh`, `status`, `sort`)
SELECT 
  1 AS offerwall_config_id,
  s.id AS scene_id,
  CASE 
    WHEN s.code = 'app_launch' THEN 3
    WHEN s.code = 'main_menu' THEN 10
    WHEN s.code = 'after_level' THEN 5
    WHEN s.code = 'store' THEN 8
    WHEN s.code = 'settings' THEN 5
    WHEN s.code = 'before_exit' THEN 3
  END AS display_count,
  'priority' AS display_strategy,
  0 AS auto_refresh,
  1 AS status,
  s.sort
FROM scenes s
WHERE s.app_id = 1;

-- 6.3 为场景关联任务(基于任务类型智能分配)
-- 应用启动场景 - 显示新手任务
INSERT INTO `scene_task_relations` 
(`scene_id`, `task_id`, `priority`, `position`, `status`)
SELECT 
  (SELECT id FROM scenes WHERE app_id = 1 AND code = 'app_launch'),
  t.id,
  10 - ROW_NUMBER() OVER (ORDER BY t.id) AS priority,
  NULL AS position,
  1 AS status
FROM tasks t
WHERE t.app_id = 1 AND t.is_newbie = 1 AND t.status = 1
LIMIT 5;

-- 主菜单场景 - 显示每日任务和广告任务
INSERT INTO `scene_task_relations` 
(`scene_id`, `task_id`, `priority`, `position`, `status`)
SELECT 
  (SELECT id FROM scenes WHERE app_id = 1 AND code = 'main_menu'),
  t.id,
  CASE 
    WHEN tt.code = 'ad' THEN 10
    WHEN tt.code = 'daily' THEN 8
    ELSE 5
  END AS priority,
  NULL AS position,
  1 AS status
FROM tasks t
JOIN task_types tt ON t.task_type_id = tt.id
WHERE t.app_id = 1 
  AND t.is_newbie = 0 
  AND t.status = 1
  AND tt.code IN ('ad', 'daily', 'interaction')
LIMIT 10;

-- 关卡后场景 - 显示视频任务和高奖励任务
INSERT INTO `scene_task_relations` 
(`scene_id`, `task_id`, `priority`, `position`, `status`)
SELECT 
  (SELECT id FROM scenes WHERE app_id = 1 AND code = 'after_level'),
  t.id,
  CASE 
    WHEN tt.code = 'video' THEN 10
    WHEN t.reward_points >= 100 THEN 9
    ELSE 5
  END AS priority,
  CASE WHEN tt.code = 'video' THEN 1 ELSE NULL END AS position,
  1 AS status
FROM tasks t
JOIN task_types tt ON t.task_type_id = tt.id
WHERE t.app_id = 1 
  AND t.status = 1
  AND (tt.code = 'video' OR t.reward_points >= 50)
LIMIT 5;

-- 商店场景 - 显示高积分任务
INSERT INTO `scene_task_relations` 
(`scene_id`, `task_id`, `priority`, `position`, `status`)
SELECT 
  (SELECT id FROM scenes WHERE app_id = 1 AND code = 'store'),
  t.id,
  10 - ROW_NUMBER() OVER (ORDER BY t.reward_points DESC) AS priority,
  NULL AS position,
  1 AS status
FROM tasks t
WHERE t.app_id = 1 
  AND t.status = 1
  AND t.reward_points >= 20
ORDER BY t.reward_points DESC
LIMIT 8;

-- =============================================
-- 7. 数据迁移 - 从positions JSON迁移到新表
-- =============================================

-- 7.1 检查现有offerwall_configs的positions字段
-- SELECT id, name, positions FROM offerwall_configs WHERE positions IS NOT NULL;

-- 7.2 迁移脚本示例(需要根据实际数据调整)
/*
-- 假设positions格式为: ["app_launch", "main_menu", "store"]
-- 需要解析JSON并插入到offerwall_scene_relations表

-- 方法1: 手动迁移(推荐)
INSERT INTO offerwall_scene_relations (offerwall_config_id, scene_id, display_count, status)
SELECT 
  oc.id,
  s.id,
  10,
  1
FROM offerwall_configs oc
CROSS JOIN scenes s
WHERE JSON_CONTAINS(oc.positions, JSON_QUOTE(s.code))
  AND s.app_id = oc.app_id;

-- 方法2: 清空positions字段(迁移完成后执行)
-- UPDATE offerwall_configs SET positions = NULL WHERE positions IS NOT NULL;
*/

-- =============================================
-- 8. 创建视图 - 简化常用查询
-- =============================================

-- 8.1 场景任务列表视图
CREATE OR REPLACE VIEW `v_scene_tasks` AS
SELECT 
  s.id AS scene_id,
  s.app_id,
  s.code AS scene_code,
  s.name AS scene_name,
  t.id AS task_id,
  t.title AS task_title,
  t.reward_points,
  tt.name AS task_type_name,
  str.priority,
  str.position,
  str.status AS relation_status
FROM scenes s
JOIN scene_task_relations str ON s.id = str.scene_id
JOIN tasks t ON str.task_id = t.id
JOIN task_types tt ON t.task_type_id = tt.id
WHERE s.status = 1 AND str.status = 1 AND t.status = 1;

-- 8.2 积分墙场景关系视图
CREATE OR REPLACE VIEW `v_offerwall_scenes` AS
SELECT 
  oc.id AS offerwall_id,
  oc.name AS offerwall_name,
  oc.theme,
  s.id AS scene_id,
  s.code AS scene_code,
  s.name AS scene_name,
  osr.display_count,
  osr.display_strategy,
  osr.status AS relation_status
FROM offerwall_configs oc
JOIN offerwall_scene_relations osr ON oc.id = osr.offerwall_config_id
JOIN scenes s ON osr.scene_id = s.id
WHERE oc.status = 2 AND osr.status = 1 AND s.status = 1;

-- =============================================
-- 9. 创建索引优化查询性能
-- =============================================

-- 已在表创建时添加了基础索引
-- 根据实际使用情况,可能需要添加复合索引:

-- 9.1 场景-任务关系表的复合索引
CREATE INDEX `idx_scene_priority_status` ON `scene_task_relations`(`scene_id`, `priority` DESC, `status`);

-- 9.2 用户场景行为记录的复合索引
CREATE INDEX `idx_user_scene_action` ON `user_scene_records`(`user_id`, `scene_id`, `action_type`, `date`);

-- =============================================
-- 10. 回滚脚本 (如需回滚,执行以下语句)
-- =============================================
/*
-- 删除视图
DROP VIEW IF EXISTS v_scene_tasks;
DROP VIEW IF EXISTS v_offerwall_scenes;

-- 删除索引
ALTER TABLE scene_task_relations DROP INDEX idx_scene_priority_status;
ALTER TABLE user_scene_records DROP INDEX idx_user_scene_action;

-- 删除新增表(按依赖顺序删除)
DROP TABLE IF EXISTS user_scene_records;
DROP TABLE IF EXISTS scene_task_relations;
DROP TABLE IF EXISTS offerwall_scene_relations;
DROP TABLE IF EXISTS scenes;

-- 恢复 offerwall_configs 表
ALTER TABLE offerwall_configs 
MODIFY COLUMN positions JSON DEFAULT NULL COMMENT '展示位置:["app_launch","main_menu","after_level","store","settings"]';

-- 恢复 tasks 表
ALTER TABLE tasks DROP COLUMN IF EXISTS default_scenes;
*/

-- =============================================
-- 验证脚本
-- =============================================

-- 查看场景数量
SELECT COUNT(*) AS scene_count FROM scenes;

-- 查看积分墙-场景关系
SELECT COUNT(*) AS offerwall_scene_count FROM offerwall_scene_relations;

-- 查看场景-任务关系
SELECT COUNT(*) AS scene_task_count FROM scene_task_relations;

-- 查看每个场景关联的任务数量
SELECT 
  s.code,
  s.name,
  COUNT(str.id) AS task_count
FROM scenes s
LEFT JOIN scene_task_relations str ON s.id = str.scene_id
GROUP BY s.id, s.code, s.name;

-- =============================================
-- 完成提示
-- =============================================
SELECT '场景化优化迁移完成！' AS message,
       '已创建4张新表: scenes, offerwall_scene_relations, scene_task_relations, user_scene_records' AS info,
       '请检查数据是否正确迁移' AS reminder;
