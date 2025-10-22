-- =============================================
-- 多APP应用管理 - 数据库迁移脚本
-- 创建时间: 2025-10-18
-- 说明: 支持一个客户管理多个APP应用,每个APP拥有独立的任务和广告配置
-- =============================================

USE `jifen`;

-- =============================================
-- 1. 创建应用管理表 (apps)
-- =============================================
DROP TABLE IF EXISTS `apps`;
CREATE TABLE `apps` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '应用ID',
  `name` VARCHAR(100) NOT NULL COMMENT '应用名称',
  `package_name` VARCHAR(200) NOT NULL COMMENT '包名(Android:com.xxx iOS:bundleId)',
  `platform` VARCHAR(20) NOT NULL COMMENT '平台:android|ios|web',
  `icon_url` VARCHAR(500) DEFAULT NULL COMMENT '应用图标URL',
  `app_key` VARCHAR(64) NOT NULL UNIQUE COMMENT 'APP密钥(用于API认证)',
  `app_secret` VARCHAR(128) NOT NULL COMMENT 'APP秘钥',
  `client_id` INT UNSIGNED NOT NULL COMMENT '所属客户ID',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态:0-禁用 1-启用',
  
  -- 积分墙配置
  `enable_whitelist` TINYINT NOT NULL DEFAULT 0 COMMENT '是否启用白名单',
  `ip_whitelist` TEXT DEFAULT NULL COMMENT 'IP白名单(逗号分隔)',
  `enable_statistics` TINYINT NOT NULL DEFAULT 1 COMMENT '是否启用统计',
  `default_language` VARCHAR(10) DEFAULT 'zh_CN' COMMENT '默认语言',
  `default_region` VARCHAR(10) DEFAULT 'CN' COMMENT '默认地区',
  
  -- 其他配置
  `extra_config` JSON DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_client_id` (`client_id`),
  INDEX `idx_platform` (`platform`),
  INDEX `idx_app_key` (`app_key`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`client_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='应用管理表';

-- =============================================
-- 2. 修改现有表 - 添加 app_id 字段
-- =============================================

-- 2.1 修改任务表 (tasks)
ALTER TABLE `tasks` 
ADD COLUMN `app_id` INT UNSIGNED DEFAULT NULL COMMENT '所属应用ID(NULL表示全局任务)' AFTER `task_type_id`,
ADD INDEX `idx_app_id` (`app_id`),
ADD CONSTRAINT `fk_tasks_app_id` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE CASCADE;

-- 2.2 修改广告配置表 (ad_configs)
ALTER TABLE `ad_configs` 
ADD COLUMN `app_id` INT UNSIGNED DEFAULT NULL COMMENT '所属应用ID(NULL表示全局广告)' AFTER `id`,
ADD INDEX `idx_app_id` (`app_id`),
ADD CONSTRAINT `fk_ad_configs_app_id` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE CASCADE;

-- 2.3 修改签到配置表 (signin_configs)
ALTER TABLE `signin_configs` 
ADD COLUMN `app_id` INT UNSIGNED DEFAULT NULL COMMENT '所属应用ID(NULL表示全局配置)' AFTER `id`,
ADD INDEX `idx_app_id` (`app_id`),
ADD CONSTRAINT `fk_signin_configs_app_id` FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE CASCADE;

-- =============================================
-- 3. 初始化示例数据
-- =============================================

-- 插入示例应用 (假设client_id=1存在)
-- INSERT INTO `apps` (`name`, `package_name`, `platform`, `icon_url`, `app_key`, `app_secret`, `client_id`, `status`, `enable_whitelist`, `enable_statistics`, `default_language`, `default_region`) VALUES
-- ('示例APP-Android', 'com.example.app', 'android', 'https://example.com/icon.png', MD5(CONCAT('app_', UNIX_TIMESTAMP(), '_1')), SHA2(CONCAT('secret_', UNIX_TIMESTAMP(), '_1'), 256), 1, 1, 0, 1, 'zh_CN', 'CN'),
-- ('示例APP-iOS', 'com.example.app.ios', 'ios', 'https://example.com/icon_ios.png', MD5(CONCAT('app_', UNIX_TIMESTAMP(), '_2')), SHA2(CONCAT('secret_', UNIX_TIMESTAMP(), '_2'), 256), 1, 1, 0, 1, 'zh_CN', 'CN');

-- =============================================
-- 4. 数据迁移说明
-- =============================================
-- 注意事项:
-- 1. 现有的 tasks, ad_configs, signin_configs 数据的 app_id 默认为 NULL (表示全局配置)
-- 2. 如果需要将现有数据关联到特定APP,请手动执行 UPDATE 语句
-- 3. 新创建的任务/广告/签到配置必须指定 app_id
-- 4. 客户端API调用时需要传递 app_key 进行应用识别

-- 示例: 将现有任务关联到第一个APP
-- UPDATE `tasks` SET `app_id` = 1 WHERE `id` IN (1, 2, 3);

-- =============================================
-- 5. 回滚脚本 (如需回滚,执行以下语句)
-- =============================================
-- ALTER TABLE `tasks` DROP FOREIGN KEY `fk_tasks_app_id`;
-- ALTER TABLE `tasks` DROP INDEX `idx_app_id`;
-- ALTER TABLE `tasks` DROP COLUMN `app_id`;

-- ALTER TABLE `ad_configs` DROP FOREIGN KEY `fk_ad_configs_app_id`;
-- ALTER TABLE `ad_configs` DROP INDEX `idx_app_id`;
-- ALTER TABLE `ad_configs` DROP COLUMN `app_id`;

-- ALTER TABLE `signin_configs` DROP FOREIGN KEY `fk_signin_configs_app_id`;
-- ALTER TABLE `signin_configs` DROP INDEX `idx_app_id`;
-- ALTER TABLE `signin_configs` DROP COLUMN `app_id`;

-- DROP TABLE IF EXISTS `apps`;
