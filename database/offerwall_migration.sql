-- =============================================
-- 积分墙Plus配置 - 数据库迁移脚本
-- 创建时间: 2025-10-19
-- 说明: 支持积分墙Plus和弹窗信息的配置管理
-- =============================================

USE `jifen`;

-- =============================================
-- 1. 创建积分墙Plus配置表 (offerwall_configs)
-- =============================================
DROP TABLE IF EXISTS `offerwall_configs`;
CREATE TABLE `offerwall_configs` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '配置ID',
  `app_id` INT UNSIGNED NOT NULL COMMENT '所属应用ID',
  `name` VARCHAR(100) NOT NULL COMMENT '内容名称',
  `type` VARCHAR(20) NOT NULL DEFAULT 'offerwall_plus' COMMENT '类型:offerwall_plus-积分墙Plus popup-弹窗信息',
  `platform` VARCHAR(20) NOT NULL DEFAULT 'iOS' COMMENT '平台:iOS|android|web',
  `icon_url` VARCHAR(500) DEFAULT NULL COMMENT '图标URL',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态:0-禁用 1-启用 2-锁定',
  `is_test` TINYINT NOT NULL DEFAULT 0 COMMENT '是否测试模式:0-否 1-是',
  
  -- VC Reward 配置
  `currency_type` VARCHAR(50) DEFAULT NULL COMMENT '虚拟货币类型:coin-金币 points-积分 diamond-钻石',
  `exchange_rate_type` VARCHAR(20) DEFAULT 'default' COMMENT '汇率类型:default-默认 custom-自定义 tiered-分级 percentage-百分比',
  `exchange_rate_value` DECIMAL(10, 4) DEFAULT 1.0000 COMMENT '汇率值',
  `currency_icon` VARCHAR(500) DEFAULT NULL COMMENT '货币图标URL',
  `currency_icon_name` VARCHAR(200) DEFAULT NULL COMMENT '货币图标文件名',
  
  -- 主题配置
  `theme` VARCHAR(50) NOT NULL DEFAULT 'clean' COMMENT '主题:clean|bw|deep_blue|tappy|tapout',
  
  -- 标题图像
  `default_image` VARCHAR(500) DEFAULT NULL COMMENT '默认图片URL',
  `default_image_name` VARCHAR(200) DEFAULT NULL COMMENT '默认图片文件名',
  `promo_image` VARCHAR(500) DEFAULT NULL COMMENT '促销图片URL',
  `promo_image_name` VARCHAR(200) DEFAULT NULL COMMENT '促销图片文件名',
  
  -- 标题信息颜色
  `title_text` VARCHAR(100) DEFAULT '文本' COMMENT '标题文本标签',
  `title_color` VARCHAR(20) DEFAULT '#333333' COMMENT '标题文字颜色',
  `title_bg` VARCHAR(20) DEFAULT '#ffffff' COMMENT '标题背景颜色',
  
  -- 广告文本颜色
  `ad_text` VARCHAR(100) DEFAULT '标题' COMMENT '广告文本标签',
  `ad_text_color` VARCHAR(20) DEFAULT '#333333' COMMENT '广告标题颜色',
  `ad_content` VARCHAR(100) DEFAULT '内容' COMMENT '广告内容标签',
  `ad_content_color` VARCHAR(20) DEFAULT '#666666' COMMENT '广告内容颜色',
  
  -- 广告图片颜色
  `ad_bg` VARCHAR(100) DEFAULT '边缘' COMMENT '广告边缘标签',
  `ad_bg_color` VARCHAR(20) DEFAULT '#eaeaea' COMMENT '广告边缘颜色(border-bottom)',
  `ad_inner_bg` VARCHAR(100) DEFAULT '背景' COMMENT '广告背景标签',
  `ad_inner_bg_color` VARCHAR(20) DEFAULT '#f9f9f9' COMMENT '广告图片背景颜色(整体背景)',
  
  -- 广告按钮颜色
  `ad_button_text` VARCHAR(100) DEFAULT '文本' COMMENT '按钮文本标签',
  `ad_button_text_color` VARCHAR(20) DEFAULT '#ffffff' COMMENT '按钮文字颜色',
  `ad_button_bg` VARCHAR(100) DEFAULT '背景' COMMENT '按钮背景标签',
  `ad_button_color` VARCHAR(20) DEFAULT '#999999' COMMENT '按钮背景颜色',
  
  -- VC Reward颜色
  `vc_reward_text` VARCHAR(100) DEFAULT '文本' COMMENT 'VC奖励文本标签',
  `vc_reward_color` VARCHAR(20) DEFAULT '#808080' COMMENT 'VC奖励文字颜色',
  `vc_reward_bg` VARCHAR(20) DEFAULT '#f0f0f0' COMMENT 'VC奖励背景颜色',
  
  -- 底部背景色
  `background` VARCHAR(100) DEFAULT '背景' COMMENT '底部背景标签',
  `background_color` VARCHAR(20) DEFAULT '#d2d2d2' COMMENT '底部背景颜色(任务项背景)',
  
  -- 展示位置 (JSON数组)
  `positions` JSON DEFAULT NULL COMMENT '展示位置:["app_launch","main_menu","after_level","store","settings"]',
  
  -- 高级设置
  `auto_refresh` TINYINT NOT NULL DEFAULT 0 COMMENT '自动刷新:0-否 1-是',
  `display_count` INT NOT NULL DEFAULT 10 COMMENT '显示数量',
  
  -- 额外配置
  `extra_config` JSON DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_app_id` (`app_id`),
  INDEX `idx_type` (`type`),
  INDEX `idx_platform` (`platform`),
  INDEX `idx_status` (`status`),
  INDEX `idx_theme` (`theme`),
  FOREIGN KEY (`app_id`) REFERENCES `apps`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分墙Plus配置表';

-- =============================================
-- 2. 创建索引优化查询
-- =============================================
CREATE INDEX `idx_app_status` ON `offerwall_configs`(`app_id`, `status`);
CREATE INDEX `idx_type_status` ON `offerwall_configs`(`type`, `status`);

-- =============================================
-- 3. 初始化示例数据
-- =============================================
-- 插入示例配置 (假设app_id=1存在)
-- INSERT INTO `offerwall_configs` (
--   `app_id`, `name`, `type`, `platform`, `theme`, 
--   `currency_type`, `title_color`, `title_bg`,
--   `ad_text_color`, `ad_content_color`, `ad_bg_color`, `ad_inner_bg_color`,
--   `ad_button_text_color`, `ad_button_color`, 
--   `vc_reward_color`, `background_color`,
--   `positions`, `status`
-- ) VALUES (
--   1, '默认积分墙', 'offerwall_plus', 'iOS', 'clean',
--   'coin', '#333333', '#ffffff',
--   '#333333', '#666666', '#eaeaea', '#f9f9f9',
--   '#ffffff', '#999999',
--   '#808080', '#d2d2d2',
--   '["app_launch"]', 1
-- );

-- =============================================
-- 4. 回滚脚本 (如需回滚,执行以下语句)
-- =============================================
-- DROP TABLE IF EXISTS `offerwall_configs`;

