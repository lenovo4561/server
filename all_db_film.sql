-- MySQL dump for database: jifen
-- Generated on: 2025/10/23 02:22:26
-- Host: localhost:3306

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for ad_configs
-- ----------------------------
DROP TABLE IF EXISTS `ad_configs`;
CREATE TABLE `ad_configs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '广告ID',
  `app_id` int unsigned DEFAULT NULL COMMENT '所属应用ID(NULL表示全局广告)',
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '广告名称',
  `platform` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '广告平台',
  `ad_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '广告类型 video-视频 banner-横幅 interstitial-插屏 reward-激励',
  `ad_unit_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '广告单元ID',
  `reward_points` int NOT NULL DEFAULT '0' COMMENT '观看奖励积分',
  `daily_limit` int DEFAULT NULL COMMENT '每日观看次数限制',
  `priority` int NOT NULL DEFAULT '0' COMMENT '优先级',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 0-禁用 1-启用',
  `extra_config` json DEFAULT NULL COMMENT '额外配置',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_app_id` (`app_id`),
  CONSTRAINT `fk_ad_configs_app_id` FOREIGN KEY (`app_id`) REFERENCES `apps` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='广告配置表';

-- ----------------------------
-- Table structure for apps
-- ----------------------------
DROP TABLE IF EXISTS `apps`;
CREATE TABLE `apps` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '应用ID',
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '应用名称',
  `package_name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '包名(Android:com.xxx iOS:bundleId)',
  `platform` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '平台:android|ios|web',
  `icon_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '应用图标URL',
  `callback_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '回调地址，用于任务完成后通知应用',
  `app_key` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'APP密钥(用于API认证)',
  `app_secret` varchar(128) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'APP秘钥',
  `client_id` int unsigned NOT NULL COMMENT '所属客户ID',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态:0-禁用 1-启用',
  `enable_whitelist` tinyint NOT NULL DEFAULT '0' COMMENT '是否启用白名单',
  `ip_whitelist` text COLLATE utf8mb4_unicode_ci COMMENT 'IP白名单(逗号分隔)',
  `enable_statistics` tinyint NOT NULL DEFAULT '1' COMMENT '是否启用统计',
  `default_language` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT 'zh_CN' COMMENT '默认语言',
  `default_region` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT 'CN' COMMENT '默认地区',
  `extra_config` json DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `app_key` (`app_key`),
  KEY `idx_client_id` (`client_id`),
  KEY `idx_platform` (`platform`),
  KEY `idx_app_key` (`app_key`),
  KEY `idx_status` (`status`),
  CONSTRAINT `apps_ibfk_1` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='应用管理表';

-- ----------------------------
-- Records of apps
-- ----------------------------
BEGIN;
INSERT INTO `apps` (`id`, `name`, `package_name`, `platform`, `icon_url`, `callback_url`, `app_key`, `app_secret`, `client_id`, `status`, `enable_whitelist`, `ip_whitelist`, `enable_statistics`, `default_language`, `default_region`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (3, '渣渣电影', 'http://localhost:8080/', 'web', 'http://localhost:4000/images/avatar/monkey.png', 'http://localhost:4000/api/task/callback', '804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512', 'c73a13755b82e5532321529d6086f9d44e743da9e11064ca339b03763ffdd719bf571e8a709997ecd90f1f749896b1c16145e4805acae030a62ca1439c5183b3', 1, 1, 0, NULL, 1, 'zh_CN', 'CN', [object Object], '', '2025-10-19 00:31:11', '2025-10-20 10:14:39');
COMMIT;

-- ----------------------------
-- Table structure for offerwall_configs
-- ----------------------------
DROP TABLE IF EXISTS `offerwall_configs`;
CREATE TABLE `offerwall_configs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '配置ID',
  `app_id` int unsigned NOT NULL COMMENT '所属应用ID',
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '内容名称',
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'offerwall_plus' COMMENT '类型:offerwall_plus-积分墙Plus popup-弹窗信息',
  `platform` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'iOS' COMMENT '平台:iOS|android|web',
  `icon_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图标URL',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态:0-禁用 1-启用 2-锁定',
  `is_test` tinyint NOT NULL DEFAULT '0' COMMENT '是否测试模式:0-否 1-是',
  `currency_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '虚拟货币类型:coin-金币 points-积分 diamond-钻石',
  `exchange_rate_type` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT 'default' COMMENT '汇率类型:default-默认 custom-自定义 tiered-分级 percentage-百分比',
  `exchange_rate_value` decimal(10,4) DEFAULT '1.0000' COMMENT '汇率值',
  `currency_icon` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '货币图标URL',
  `currency_icon_name` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '货币图标文件名',
  `theme` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'clean' COMMENT '主题:clean|bw|deep_blue|tappy|tapout',
  `default_image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '默认图片URL',
  `default_image_name` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '默认图片文件名',
  `promo_image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '促销图片URL',
  `promo_image_name` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '促销图片文件名',
  `title_text` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '文本' COMMENT '标题文本标签',
  `title_color` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#333333' COMMENT '标题文字颜色',
  `title_bg` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#ffffff' COMMENT '标题背景颜色',
  `ad_text` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '标题' COMMENT '广告文本标签',
  `ad_text_color` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#333333' COMMENT '广告标题颜色',
  `ad_content` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '内容' COMMENT '广告内容标签',
  `ad_content_color` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#666666' COMMENT '广告内容颜色',
  `ad_bg` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '边缘' COMMENT '广告边缘标签',
  `ad_bg_color` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#eaeaea' COMMENT '广告边缘颜色(border-bottom)',
  `ad_inner_bg` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '背景' COMMENT '广告背景标签',
  `ad_inner_bg_color` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#f9f9f9' COMMENT '广告图片背景颜色(整体背景)',
  `task_item_bg` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#16213e' COMMENT '任务条目背景色(广告背景)',
  `ad_button_text` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '文本' COMMENT '按钮文本标签',
  `ad_button_text_color` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#ffffff' COMMENT '按钮文字颜色',
  `ad_button_bg` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '背景' COMMENT '按钮背景标签',
  `ad_button_color` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#999999' COMMENT '按钮背景颜色',
  `vc_reward_text` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '文本' COMMENT 'VC奖励文本标签',
  `vc_reward_color` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#808080' COMMENT 'VC奖励文字颜色',
  `vc_reward_bg` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#f0f0f0' COMMENT 'VC奖励背景颜色',
  `background` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '背景' COMMENT '底部背景标签',
  `background_color` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '#d2d2d2' COMMENT '底部背景颜色(任务项背景)',
  `positions` json DEFAULT NULL COMMENT '【已废弃】请使用offerwall_scene_relations表',
  `auto_refresh` tinyint NOT NULL DEFAULT '0' COMMENT '自动刷新:0-否 1-是',
  `display_count` int NOT NULL DEFAULT '10' COMMENT '显示数量',
  `extra_config` json DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_app_id` (`app_id`),
  KEY `idx_type` (`type`),
  KEY `idx_platform` (`platform`),
  KEY `idx_status` (`status`),
  KEY `idx_theme` (`theme`),
  KEY `idx_app_status` (`app_id`,`status`),
  KEY `idx_type_status` (`type`,`status`),
  CONSTRAINT `offerwall_configs_ibfk_1` FOREIGN KEY (`app_id`) REFERENCES `apps` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分墙Plus配置表';

-- ----------------------------
-- Records of offerwall_configs
-- ----------------------------
BEGIN;
INSERT INTO `offerwall_configs` (`id`, `app_id`, `name`, `type`, `platform`, `icon_url`, `status`, `is_test`, `currency_type`, `exchange_rate_type`, `exchange_rate_value`, `currency_icon`, `currency_icon_name`, `theme`, `default_image`, `default_image_name`, `promo_image`, `promo_image_name`, `title_text`, `title_color`, `title_bg`, `ad_text`, `ad_text_color`, `ad_content`, `ad_content_color`, `ad_bg`, `ad_bg_color`, `ad_inner_bg`, `ad_inner_bg_color`, `task_item_bg`, `ad_button_text`, `ad_button_text_color`, `ad_button_bg`, `ad_button_color`, `vc_reward_text`, `vc_reward_color`, `vc_reward_bg`, `background`, `background_color`, `positions`, `auto_refresh`, `display_count`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (4, 3, '测试', 'offerwall_plus', 'iOS', '', 2, 0, 'coin', 'default', '1.0000', '', 'currency_bnw.png', 'bw', 'http://localhost:3000/uploads/file-1761144111577-59544939.png', '1840f05e-12ff-4310-9f63-304232c17dd7.png', '', NULL, '文本', '#ffffff', '#B86868', '广告任务', '#eef3ff', '每日获取大量奖励币', '#eef3ff', '边缘', '#4b5e7b', '#4b5e7b', '#f9f9f9', '#16213e', '文本', '#ffffff', '背景', '#F10E0E', '文本', '#cccccc', '#4b5e7b', '背景', '#16213E', app_launch, 0, 10, NULL, NULL, '2025-10-19 00:36:20', '2025-10-22 07:52:33');
COMMIT;

-- ----------------------------
-- Table structure for offerwall_scene_relations
-- ----------------------------
DROP TABLE IF EXISTS `offerwall_scene_relations`;
CREATE TABLE `offerwall_scene_relations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '关系ID',
  `offerwall_config_id` int unsigned NOT NULL COMMENT '积分墙配置ID',
  `scene_id` int unsigned NOT NULL COMMENT '场景ID',
  `display_count` int NOT NULL DEFAULT '10' COMMENT '该场景显示任务数量',
  `display_strategy` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'priority' COMMENT '展示策略:priority-优先级 random-随机 rotation-轮播',
  `auto_refresh` tinyint NOT NULL DEFAULT '0' COMMENT '自动刷新:0-否 1-是',
  `refresh_interval` int DEFAULT NULL COMMENT '刷新间隔(秒)',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态:0-禁用 1-启用',
  `valid_from` datetime DEFAULT NULL COMMENT '生效开始时间',
  `valid_to` datetime DEFAULT NULL COMMENT '生效结束时间',
  `extra_config` json DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_offerwall_scene` (`offerwall_config_id`,`scene_id`),
  KEY `idx_offerwall_id` (`offerwall_config_id`),
  KEY `idx_scene_id` (`scene_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `offerwall_scene_relations_ibfk_1` FOREIGN KEY (`offerwall_config_id`) REFERENCES `offerwall_configs` (`id`) ON DELETE CASCADE,
  CONSTRAINT `offerwall_scene_relations_ibfk_2` FOREIGN KEY (`scene_id`) REFERENCES `scenes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分墙-场景关系表';

-- ----------------------------
-- Table structure for offerwall_template_styles
-- ----------------------------
DROP TABLE IF EXISTS `offerwall_template_styles`;
CREATE TABLE `offerwall_template_styles` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '样式配置ID',
  `template_id` int unsigned DEFAULT NULL COMMENT '关联的积分墙模版ID（offerwall_templates表）',
  `channel` varchar(50) NOT NULL COMMENT '渠道标识',
  `template_name` varchar(100) DEFAULT NULL COMMENT '模版名称',
  `section_title` varchar(100) DEFAULT '广告任务' COMMENT '板块标题',
  `section_subtitle` varchar(200) DEFAULT '每天获取大量奖励币' COMMENT '板块副标题',
  `section_background_color` varchar(50) DEFAULT '#2a1a1f' COMMENT '板块背景色',
  `section_border_color` varchar(50) DEFAULT '#dd2727' COMMENT '板块边框颜色',
  `section_border_width` varchar(20) DEFAULT '2px' COMMENT '边框宽度',
  `section_border_radius` varchar(20) DEFAULT '12px' COMMENT '圆角大小',
  `task_card_background` varchar(100) DEFAULT 'rgba(42, 26, 31, 0.8)' COMMENT '任务卡片背景色',
  `task_card_border_radius` varchar(20) DEFAULT '8px' COMMENT '卡片圆角',
  `task_card_padding` varchar(50) DEFAULT '12px' COMMENT '卡片内边距',
  `task_card_margin` varchar(50) DEFAULT '0 0 10px 0' COMMENT '卡片外边距',
  `task_title_color` varchar(50) DEFAULT '#ffffff' COMMENT '任务标题颜色',
  `task_title_font_size` varchar(20) DEFAULT '14px' COMMENT '标题字体大小',
  `task_title_font_weight` varchar(20) DEFAULT 'normal' COMMENT '标题字体粗细',
  `reward_color` varchar(50) DEFAULT '#ffb400' COMMENT '奖励金币颜色',
  `reward_font_size` varchar(20) DEFAULT '14px' COMMENT '奖励字体大小',
  `reward_icon` varchar(50) DEFAULT 0xF09FAA99 COMMENT '奖励图标',
  `button_background` varchar(100) DEFAULT 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' COMMENT '按钮背景色（支持渐变）',
  `button_text_color` varchar(50) DEFAULT '#ffffff' COMMENT '按钮文字颜色',
  `button_border_radius` varchar(20) DEFAULT '20px' COMMENT '按钮圆角',
  `button_padding` varchar(50) DEFAULT '8px 20px' COMMENT '按钮内边距',
  `button_text` varchar(50) DEFAULT '去完成' COMMENT '按钮文字',
  `button_completed_text` varchar(50) DEFAULT '已完成' COMMENT '已完成按钮文字',
  `button_completed_background` varchar(100) DEFAULT '#666666' COMMENT '已完成按钮背景色',
  `progress_bar_height` varchar(20) DEFAULT '4px' COMMENT '进度条高度',
  `progress_bar_background` varchar(50) DEFAULT 'rgba(255,255,255,0.1)' COMMENT '进度条背景色',
  `progress_bar_fill_color` varchar(100) DEFAULT 'linear-gradient(90deg, #f093fb 0%, #f5576c 100%)' COMMENT '进度条填充色',
  `progress_bar_border_radius` varchar(20) DEFAULT '2px' COMMENT '进度条圆角',
  `task_icon_size` varchar(20) DEFAULT '40px' COMMENT '任务图标大小',
  `task_icon_border_radius` varchar(20) DEFAULT '8px' COMMENT '图标圆角',
  `text_secondary_color` varchar(50) DEFAULT '#999999' COMMENT '次要文字颜色',
  `divider_color` varchar(50) DEFAULT 'rgba(255,255,255,0.1)' COMMENT '分割线颜色',
  `status` tinyint(1) DEFAULT '1' COMMENT '状态：0-禁用 1-启用',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_template_id` (`template_id`),
  KEY `idx_channel` (`channel`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='积分墙模版样式配置表';

-- ----------------------------
-- Records of offerwall_template_styles
-- ----------------------------
BEGIN;
INSERT INTO `offerwall_template_styles` (`id`, `template_id`, `channel`, `template_name`, `section_title`, `section_subtitle`, `section_background_color`, `section_border_color`, `section_border_width`, `section_border_radius`, `task_card_background`, `task_card_border_radius`, `task_card_padding`, `task_card_margin`, `task_title_color`, `task_title_font_size`, `task_title_font_weight`, `reward_color`, `reward_font_size`, `reward_icon`, `button_background`, `button_text_color`, `button_border_radius`, `button_padding`, `button_text`, `button_completed_text`, `button_completed_background`, `progress_bar_height`, `progress_bar_background`, `progress_bar_fill_color`, `progress_bar_border_radius`, `task_icon_size`, `task_icon_border_radius`, `text_secondary_color`, `divider_color`, `status`, `created_at`, `updated_at`) VALUES (1, NULL, 'default', '默认广告任务样式', '广告任务', '每天获取大量奖励币', '#2a1a1f', '#dd2727', '2px', '12px', 'rgba(42, 26, 31, 0.8)', '8px', '12px', '0 0 10px 0', '#ffffff', '14px', 'normal', '#ffb400', '14px', '🪙', 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', '#ffffff', '20px', '8px 20px', '去完成', '已完成', '#666666', '4px', 'rgba(255,255,255,0.1)', 'linear-gradient(90deg, #f093fb 0%, #f5576c 100%)', '2px', '40px', '8px', '#999999', 'rgba(255,255,255,0.1)', 1, '2025-10-22 13:35:45', '2025-10-22 13:35:45');
COMMIT;

-- ----------------------------
-- Table structure for permissions
-- ----------------------------
DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '权限ID',
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '权限名称',
  `code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '权限编码',
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '权限类型 menu-菜单 button-按钮 api-接口',
  `parent_id` int unsigned DEFAULT NULL COMMENT '父级权限ID',
  `path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '路径/接口地址',
  `method` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'HTTP方法',
  `icon` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图标',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 0-禁用 1-启用',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='权限表';

-- ----------------------------
-- Records of permissions
-- ----------------------------
BEGIN;
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (1, '用户管理', 'user:manage', 'menu', NULL, '/users', NULL, 'user', 1, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (2, '用户列表', 'user:list', 'api', 1, '/api/users', 'GET', NULL, 1, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (3, '用户详情', 'user:view', 'api', 1, '/api/users/:id', 'GET', NULL, 2, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (4, '创建用户', 'user:create', 'button', 1, NULL, NULL, NULL, 3, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (5, '更新用户', 'user:update', 'button', 1, NULL, NULL, NULL, 4, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (6, '删除用户', 'user:delete', 'button', 1, NULL, NULL, NULL, 5, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (7, '角色管理', 'role:manage', 'menu', NULL, '/roles', NULL, 'team', 2, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (8, '角色列表', 'role:list', 'api', 7, '/api/roles', 'GET', NULL, 1, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (9, '角色详情', 'role:view', 'api', 7, '/api/roles/:id', 'GET', NULL, 2, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (10, '创建角色', 'role:create', 'button', 7, NULL, NULL, NULL, 3, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (11, '更新角色', 'role:update', 'button', 7, NULL, NULL, NULL, 4, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (12, '删除角色', 'role:delete', 'button', 7, NULL, NULL, NULL, 5, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (13, '分配权限', 'role:assign', 'button', 7, NULL, NULL, NULL, 6, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (14, '权限管理', 'permission:manage', 'menu', NULL, '/permissions', NULL, 'lock', 3, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (15, '权限列表', 'permission:list', 'api', 14, '/api/permissions', 'GET', NULL, 1, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (16, '权限详情', 'permission:view', 'api', 14, '/api/permissions/:id', 'GET', NULL, 2, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (17, '创建权限', 'permission:create', 'button', 14, NULL, NULL, NULL, 3, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (18, '更新权限', 'permission:update', 'button', 14, NULL, NULL, NULL, 4, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (19, '删除权限', 'permission:delete', 'button', 14, NULL, NULL, NULL, 5, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
COMMIT;

-- ----------------------------
-- Table structure for points_logs
-- ----------------------------
DROP TABLE IF EXISTS `points_logs`;
CREATE TABLE `points_logs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `change_type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '变动类型 earn-获得 use-使用 freeze-冻结 unfreeze-解冻',
  `change_amount` int NOT NULL COMMENT '变动金额',
  `before_points` int NOT NULL COMMENT '变动前积分',
  `after_points` int NOT NULL COMMENT '变动后积分',
  `source_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '来源类型 task-任务 signin-签到 ad-广告 exchange-兑换 admin-管理员操作',
  `source_id` int unsigned DEFAULT NULL COMMENT '来源ID',
  `remark` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注说明',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `points_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分变动记录表';

-- ----------------------------
-- Table structure for role_permissions
-- ----------------------------
DROP TABLE IF EXISTS `role_permissions`;
CREATE TABLE `role_permissions` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `role_id` int unsigned NOT NULL COMMENT '角色ID',
  `permission_id` int unsigned NOT NULL COMMENT '权限ID',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `role_permissions_permissionId_roleId_unique` (`role_id`,`permission_id`),
  KEY `permission_id` (`permission_id`),
  CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色权限关联表';

-- ----------------------------
-- Records of role_permissions
-- ----------------------------
BEGIN;
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (1, 1, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (2, 1, 2, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (3, 1, 3, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (4, 1, 4, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (5, 1, 5, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (6, 1, 6, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (7, 1, 7, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (8, 1, 8, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (9, 1, 9, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (10, 1, 10, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (11, 1, 11, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (12, 1, 12, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (13, 1, 13, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (14, 1, 14, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (15, 1, 15, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (16, 1, 16, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (17, 1, 17, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (18, 1, 18, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (19, 1, 19, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
COMMIT;

-- ----------------------------
-- Table structure for roles
-- ----------------------------
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '角色ID',
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '角色名称',
  `code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '角色编码',
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '角色描述',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 0-禁用 1-启用',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- ----------------------------
-- Records of roles
-- ----------------------------
BEGIN;
INSERT INTO `roles` (`id`, `name`, `code`, `description`, `status`, `created_at`, `updated_at`) VALUES (1, '超级管理员', 'admin', '拥有所有权限', 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `roles` (`id`, `name`, `code`, `description`, `status`, `created_at`, `updated_at`) VALUES (2, '普通用户', 'user', '普通用户', 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
COMMIT;

-- ----------------------------
-- Table structure for scene_task_relations
-- ----------------------------
DROP TABLE IF EXISTS `scene_task_relations`;
CREATE TABLE `scene_task_relations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '关系ID',
  `scene_id` int unsigned NOT NULL COMMENT '场景ID',
  `task_id` int unsigned NOT NULL COMMENT '任务ID',
  `priority` int NOT NULL DEFAULT '0' COMMENT '优先级(数字越大越靠前)',
  `weight` int NOT NULL DEFAULT '1' COMMENT '权重(用于随机展示算法,1-100)',
  `position` int DEFAULT NULL COMMENT '固定位置(1-N,NULL表示自动排序)',
  `display_condition` json DEFAULT NULL COMMENT '展示条件(如:{"user_level":">=5","completed_tasks":">=3"})',
  `max_display_times` int DEFAULT NULL COMMENT '最大展示次数(NULL表示不限制)',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态:0-禁用 1-启用',
  `valid_from` datetime DEFAULT NULL COMMENT '生效开始时间',
  `valid_to` datetime DEFAULT NULL COMMENT '生效结束时间',
  `extra_config` json DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `remark` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_scene_task` (`scene_id`,`task_id`),
  KEY `idx_scene_id` (`scene_id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_priority` (`priority`),
  KEY `idx_status` (`status`),
  KEY `idx_scene_priority_status` (`scene_id`,`priority` DESC,`status`),
  CONSTRAINT `scene_task_relations_ibfk_1` FOREIGN KEY (`scene_id`) REFERENCES `scenes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `scene_task_relations_ibfk_2` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='场景-任务关系表';

-- ----------------------------
-- Records of scene_task_relations
-- ----------------------------
BEGIN;
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (7, 8, 14, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-19 06:19:13', '2025-10-19 06:19:13');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (8, 8, 13, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-19 06:19:15', '2025-10-19 06:19:15');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (9, 8, 12, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-19 06:19:17', '2025-10-19 06:19:17');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (10, 8, 11, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-19 06:19:20', '2025-10-19 06:19:20');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (11, 8, 10, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-19 06:19:22', '2025-10-19 06:19:22');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (12, 8, 9, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-19 06:19:25', '2025-10-19 06:19:25');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (13, 8, 8, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-19 06:19:27', '2025-10-19 06:19:27');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (14, 8, 4, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-19 06:19:30', '2025-10-19 06:19:30');
COMMIT;

-- ----------------------------
-- Table structure for scenes
-- ----------------------------
DROP TABLE IF EXISTS `scenes`;
CREATE TABLE `scenes` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '场景ID',
  `app_id` int unsigned NOT NULL COMMENT '所属应用ID',
  `code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '场景编码:app_launch|main_menu|after_level|store|settings|custom',
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '场景名称',
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '场景描述',
  `icon` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '场景图标',
  `trigger_condition` json DEFAULT NULL COMMENT '触发条件(如:{"user_level":">=10","vip_level":">=1"})',
  `trigger_frequency` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'always' COMMENT '触发频率:always-每次 once-仅一次 daily-每日一次',
  `display_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'popup' COMMENT '展示类型:popup-弹窗 embedded-嵌入 fullscreen-全屏',
  `auto_close_delay` int DEFAULT NULL COMMENT '自动关闭延迟(秒,NULL表示不自动关闭)',
  `priority` int NOT NULL DEFAULT '0' COMMENT '优先级(数字越大优先级越高)',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态:0-禁用 1-启用',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
  `valid_from` datetime DEFAULT NULL COMMENT '生效开始时间',
  `valid_to` datetime DEFAULT NULL COMMENT '生效结束时间',
  `extra_config` json DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_app_code` (`app_id`,`code`),
  KEY `idx_app_id` (`app_id`),
  KEY `idx_code` (`code`),
  KEY `idx_status` (`status`),
  KEY `idx_priority` (`priority`),
  CONSTRAINT `scenes_ibfk_1` FOREIGN KEY (`app_id`) REFERENCES `apps` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='场景定义表';

-- ----------------------------
-- Records of scenes
-- ----------------------------
BEGIN;
INSERT INTO `scenes` (`id`, `app_id`, `code`, `name`, `description`, `icon`, `trigger_condition`, `trigger_frequency`, `display_type`, `auto_close_delay`, `priority`, `status`, `sort`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (8, 3, 'app_b', '任务中心', '', NULL, '', 'always', 'popup', NULL, 100, 1, 0, NULL, NULL, NULL, NULL, '2025-10-19 06:18:38', '2025-10-19 06:18:38');
COMMIT;

-- ----------------------------
-- Table structure for signin_configs
-- ----------------------------
DROP TABLE IF EXISTS `signin_configs`;
CREATE TABLE `signin_configs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '配置ID',
  `app_id` int unsigned DEFAULT NULL COMMENT '所属应用ID(NULL表示全局配置)',
  `day` int NOT NULL COMMENT '连续签到天数',
  `reward_points` int NOT NULL DEFAULT '0' COMMENT '奖励积分',
  `extra_reward` json DEFAULT NULL COMMENT '额外奖励',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 0-禁用 1-启用',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `day` (`day`),
  KEY `idx_app_id` (`app_id`),
  CONSTRAINT `fk_signin_configs_app_id` FOREIGN KEY (`app_id`) REFERENCES `apps` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='签到配置表';

-- ----------------------------
-- Table structure for task_milestones
-- ----------------------------
DROP TABLE IF EXISTS `task_milestones`;
CREATE TABLE `task_milestones` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '里程碑ID',
  `task_id` int unsigned NOT NULL COMMENT '任务ID',
  `progress_value` int NOT NULL COMMENT '进度值',
  `reward_points` int NOT NULL DEFAULT '0' COMMENT '奖励积分',
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '描述',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `task_id` (`task_id`),
  CONSTRAINT `task_milestones_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务进度里程碑表';

-- ----------------------------
-- Table structure for task_statistics
-- ----------------------------
DROP TABLE IF EXISTS `task_statistics`;
CREATE TABLE `task_statistics` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '统计ID',
  `task_id` int unsigned NOT NULL COMMENT '任务ID',
  `date` date NOT NULL COMMENT '统计日期',
  `start_count` int NOT NULL DEFAULT '0' COMMENT '开始次数',
  `complete_count` int NOT NULL DEFAULT '0' COMMENT '完成次数',
  `total_points` int NOT NULL DEFAULT '0' COMMENT '发放总积分',
  `unique_users` int NOT NULL DEFAULT '0' COMMENT '参与用户数',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `task_statistics_task_id_date` (`task_id`,`date`),
  CONSTRAINT `task_statistics_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务统计表';

-- ----------------------------
-- Table structure for task_types
-- ----------------------------
DROP TABLE IF EXISTS `task_types`;
CREATE TABLE `task_types` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '任务类型ID',
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务类型名称',
  `code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务类型编码',
  `icon` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图标',
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '描述',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 0-禁用 1-启用',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务类型表';

-- ----------------------------
-- Records of task_types
-- ----------------------------
BEGIN;
INSERT INTO `task_types` (`id`, `name`, `code`, `icon`, `description`, `status`, `sort`, `created_at`, `updated_at`) VALUES (1, '福利中心', 'type_1760852066569_r99fu3bc3', NULL, '', 1, 0, '2025-10-18 21:34:26', '2025-10-19 06:00:06');
INSERT INTO `task_types` (`id`, `name`, `code`, `icon`, `description`, `status`, `sort`, `created_at`, `updated_at`) VALUES (2, '新手专属任务', 'type_1760853149751_9d98xjey2', NULL, '', 1, 0, '2025-10-18 21:52:30', '2025-10-19 05:59:34');
INSERT INTO `task_types` (`id`, `name`, `code`, `icon`, `description`, `status`, `sort`, `created_at`, `updated_at`) VALUES (5, '广告任务', 'type_1760853597655_jr1l5j9l0', NULL, '', 1, 0, '2025-10-18 21:59:57', '2025-10-19 05:59:58');
COMMIT;

-- ----------------------------
-- Table structure for tasks
-- ----------------------------
DROP TABLE IF EXISTS `tasks`;
CREATE TABLE `tasks` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '任务ID',
  `task_type_id` int unsigned NOT NULL COMMENT '任务类型ID',
  `app_id` int unsigned DEFAULT NULL COMMENT '所属应用ID(NULL表示全局任务)',
  `default_scenes` json DEFAULT NULL COMMENT '默认关联场景代码数组["app_launch","main_menu"]',
  `title` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务标题',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '任务描述',
  `i18n_content` text COLLATE utf8mb4_unicode_ci COMMENT '国际化文案 JSON格式',
  `icon` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '任务图标',
  `jump_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '跳转链接',
  `page_duration` int unsigned DEFAULT NULL COMMENT '页面停留时长(秒)，用于验证用户是否完成任务',
  `reward_points` int NOT NULL DEFAULT '0' COMMENT '奖励积分',
  `target_count` int NOT NULL DEFAULT '1' COMMENT '目标完成次数',
  `daily_limit` int DEFAULT NULL COMMENT '每日完成次数限制',
  `total_limit` int DEFAULT NULL COMMENT '总完成次数限制',
  `is_newbie` tinyint NOT NULL DEFAULT '0' COMMENT '是否新手任务 0-否 1-是',
  `require_login` tinyint NOT NULL DEFAULT '0' COMMENT '是否需要登录 0-否 1-是',
  `priority` int NOT NULL DEFAULT '0' COMMENT '优先级',
  `start_time` datetime DEFAULT NULL COMMENT '开始时间',
  `end_time` datetime DEFAULT NULL COMMENT '结束时间',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 0-下架 1-上架',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
  `extra_config` json DEFAULT NULL COMMENT '额外配置',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `task_type_id` (`task_type_id`),
  KEY `idx_app_id` (`app_id`),
  CONSTRAINT `fk_tasks_app_id` FOREIGN KEY (`app_id`) REFERENCES `apps` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`task_type_id`) REFERENCES `task_types` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务表';

-- ----------------------------
-- Records of tasks
-- ----------------------------
BEGIN;
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (4, 5, NULL, NULL, '看广告最多可领315奖励币(0/20)', '完成看广告任务，获取额外100 奖励市', '{}', '', 'http://127.0.0.1:7000/detail.html', 5, 35, 1, 1, 1, 0, 0, 0, '2025-10-14 16:00:00', '2025-11-29 16:00:00', 1, 7, NULL, '2025-10-18 22:05:31', '2025-10-20 10:25:27');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (8, 5, NULL, NULL, '访问并阅读你喜欢的内容(0/5)', '', '{}', '', 'http://127.0.0.1:7000/detail.html', 5, 5, 1, NULL, NULL, 0, 0, 0, '2025-09-30 16:00:00', '2025-11-28 16:00:00', 1, 0, NULL, '2025-10-19 06:15:30', '2025-10-20 10:25:24');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (9, 5, NULL, NULL, '今日限时任务奖励(0/5)', '', '{}', '', 'http://127.0.0.1:7000/detail.html', 5, 3, 1, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-19 06:16:32', '2025-10-20 10:29:40');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (10, 5, NULL, NULL, '阅读2篇不同的文章(0/10)', '', '{}', '', 'http://127.0.0.1:7000/detail.html', 5, 5, 1, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-19 06:16:58', '2025-10-20 10:25:20');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (11, 5, NULL, NULL, '阅读3篇不同的文章(0/10)', '', '{}', '', 'http://127.0.0.1:7000/detail.html', 5, 3, 1, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-19 06:17:16', '2025-10-20 10:25:17');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (12, 5, NULL, NULL, '阅读2篇不同的文章(0/5)', '', '{}', '', 'http://127.0.0.1:7000/detail.html', 5, 3, 1, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-19 06:17:29', '2025-10-20 10:25:13');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (13, 5, NULL, NULL, '加载并访问3个页面(0/5)', '', '{}', '', 'http://127.0.0.1:7000/detail.html', 5, 5, 1, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-19 06:17:46', '2025-10-20 09:23:21');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (14, 5, NULL, NULL, '阅读2篇不同的文章(0/5)', '', '{}', '', 'http://127.0.0.1:7000/detail.html', 5, 3, 1, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-19 06:17:57', '2025-10-20 09:23:11');
COMMIT;

-- ----------------------------
-- Table structure for user_ad_records
-- ----------------------------
DROP TABLE IF EXISTS `user_ad_records`;
CREATE TABLE `user_ad_records` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `ad_config_id` int unsigned NOT NULL COMMENT '广告配置ID',
  `task_id` int unsigned DEFAULT NULL COMMENT '关联任务ID',
  `watch_duration` int NOT NULL DEFAULT '0' COMMENT '观看时长(秒)',
  `reward_points` int NOT NULL DEFAULT '0' COMMENT '获得积分',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 0-未完成 1-已完成',
  `date` date NOT NULL COMMENT '观看日期',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `ad_config_id` (`ad_config_id`),
  CONSTRAINT `user_ad_records_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_ad_records_ibfk_2` FOREIGN KEY (`ad_config_id`) REFERENCES `ad_configs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户广告观看记录表';

-- ----------------------------
-- Table structure for user_audits
-- ----------------------------
DROP TABLE IF EXISTS `user_audits`;
CREATE TABLE `user_audits` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '审核记录ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `audit_status` tinyint NOT NULL COMMENT '审核状态 1-通过 2-拒绝',
  `audit_remark` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '审核备注',
  `auditor_id` int unsigned NOT NULL COMMENT '审核人ID',
  `audit_time` datetime NOT NULL COMMENT '审核时间',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `auditor_id` (`auditor_id`),
  CONSTRAINT `user_audits_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_audits_ibfk_2` FOREIGN KEY (`auditor_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户审核记录表';

-- ----------------------------
-- Table structure for user_milestone_records
-- ----------------------------
DROP TABLE IF EXISTS `user_milestone_records`;
CREATE TABLE `user_milestone_records` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `user_task_record_id` int unsigned NOT NULL COMMENT '用户任务记录ID',
  `milestone_id` int unsigned NOT NULL COMMENT '里程碑ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `task_id` int unsigned NOT NULL COMMENT '任务ID',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '状态 0-未完成 1-已完成',
  `reward_points` int NOT NULL DEFAULT '0' COMMENT '奖励积分',
  `completed_at` datetime DEFAULT NULL COMMENT '完成时间',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_task_record_id` (`user_task_record_id`),
  KEY `milestone_id` (`milestone_id`),
  CONSTRAINT `user_milestone_records_ibfk_1` FOREIGN KEY (`user_task_record_id`) REFERENCES `user_task_records` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_milestone_records_ibfk_2` FOREIGN KEY (`milestone_id`) REFERENCES `task_milestones` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户任务里程碑记录表';

-- ----------------------------
-- Table structure for user_points
-- ----------------------------
DROP TABLE IF EXISTS `user_points`;
CREATE TABLE `user_points` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `total_points` int NOT NULL DEFAULT '0' COMMENT '总积分',
  `available_points` int NOT NULL DEFAULT '0' COMMENT '可用积分',
  `frozen_points` int NOT NULL DEFAULT '0' COMMENT '冻结积分',
  `used_points` int NOT NULL DEFAULT '0' COMMENT '已使用积分',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `user_points_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户积分表';

-- ----------------------------
-- Table structure for user_roles
-- ----------------------------
DROP TABLE IF EXISTS `user_roles`;
CREATE TABLE `user_roles` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `role_id` int unsigned NOT NULL COMMENT '角色ID',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_roles_roleId_userId_unique` (`user_id`,`role_id`),
  KEY `role_id` (`role_id`),
  CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_roles_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户角色关联表';

-- ----------------------------
-- Records of user_roles
-- ----------------------------
BEGIN;
INSERT INTO `user_roles` (`id`, `user_id`, `role_id`, `created_at`, `updated_at`) VALUES (1, 1, 1, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
COMMIT;

-- ----------------------------
-- Table structure for user_scene_records
-- ----------------------------
DROP TABLE IF EXISTS `user_scene_records`;
CREATE TABLE `user_scene_records` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `scene_id` int unsigned NOT NULL COMMENT '场景ID',
  `offerwall_config_id` int unsigned DEFAULT NULL COMMENT '积分墙配置ID',
  `action_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '行为类型:view-查看 click-点击 close-关闭 complete-完成',
  `stay_duration` int DEFAULT NULL COMMENT '停留时长(秒)',
  `task_clicked` int unsigned DEFAULT NULL COMMENT '点击的任务ID',
  `task_completed` int unsigned DEFAULT NULL COMMENT '完成的任务ID',
  `device_info` json DEFAULT NULL COMMENT '设备信息(JSON格式)',
  `ip_address` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'IP地址',
  `date` date NOT NULL COMMENT '日期',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_scene_id` (`scene_id`),
  KEY `idx_date` (`date`),
  KEY `idx_action_type` (`action_type`),
  KEY `idx_user_scene_date` (`user_id`,`scene_id`,`date`),
  KEY `task_clicked` (`task_clicked`),
  KEY `task_completed` (`task_completed`),
  KEY `idx_user_scene_action` (`user_id`,`scene_id`,`action_type`,`date`),
  CONSTRAINT `user_scene_records_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_scene_records_ibfk_2` FOREIGN KEY (`scene_id`) REFERENCES `scenes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_scene_records_ibfk_3` FOREIGN KEY (`task_clicked`) REFERENCES `tasks` (`id`) ON DELETE SET NULL,
  CONSTRAINT `user_scene_records_ibfk_4` FOREIGN KEY (`task_completed`) REFERENCES `tasks` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户场景行为记录表';

-- ----------------------------
-- Table structure for user_signin_records
-- ----------------------------
DROP TABLE IF EXISTS `user_signin_records`;
CREATE TABLE `user_signin_records` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `signin_date` date NOT NULL COMMENT '签到日期',
  `continuous_days` int NOT NULL DEFAULT '1' COMMENT '连续签到天数',
  `reward_points` int NOT NULL DEFAULT '0' COMMENT '获得积分',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_signin_records_user_id_signin_date` (`user_id`,`signin_date`),
  CONSTRAINT `user_signin_records_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户签到记录表';

-- ----------------------------
-- Table structure for user_task_records
-- ----------------------------
DROP TABLE IF EXISTS `user_task_records`;
CREATE TABLE `user_task_records` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `task_id` int unsigned NOT NULL COMMENT '任务ID',
  `progress` int NOT NULL DEFAULT '0' COMMENT '当前进度',
  `target_count` int NOT NULL DEFAULT '1' COMMENT '目标次数',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '状态 0-进行中 1-已完成',
  `reward_points` int NOT NULL DEFAULT '0' COMMENT '获得积分',
  `completed_at` datetime DEFAULT NULL COMMENT '完成时间',
  `date` date NOT NULL COMMENT '任务日期',
  `extra_data` json DEFAULT NULL COMMENT '额外数据',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `task_id` (`task_id`),
  CONSTRAINT `user_task_records_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_task_records_ibfk_2` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户任务完成记录表';

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码',
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '邮箱',
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '手机号',
  `avatar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '头像',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 0-禁用 1-启用',
  `audit_status` tinyint NOT NULL DEFAULT '0' COMMENT '审核状态 0-待审核 1-审核通过 2-审核拒绝',
  `audit_remark` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '审核备注',
  `audit_time` datetime DEFAULT NULL COMMENT '审核时间',
  `auditor_id` int unsigned DEFAULT NULL COMMENT '审核人ID',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- ----------------------------
-- Records of users
-- ----------------------------
BEGIN;
INSERT INTO `users` (`id`, `username`, `password`, `email`, `phone`, `avatar`, `status`, `audit_status`, `audit_remark`, `audit_time`, `auditor_id`, `created_at`, `updated_at`) VALUES (1, 'admin1', '$2b$10$4vUpmYciRfqW1z2NcAq59.07hpDtNbNMdzt2V.4RhfT35GFQ/ENz2', 'admin@example.com', NULL, NULL, 1, 1, NULL, NULL, NULL, '2025-10-17 08:31:00', '2025-10-17 08:31:00');
INSERT INTO `users` (`id`, `username`, `password`, `email`, `phone`, `avatar`, `status`, `audit_status`, `audit_remark`, `audit_time`, `auditor_id`, `created_at`, `updated_at`) VALUES (2, 'lzt', '$2b$10$1eBBavYGke.7/GtnbNOygeqUWuJhEg9Qc/72li0Ay8hLaODC9vwm.', NULL, NULL, NULL, 1, 1, NULL, NULL, NULL, '2025-10-17 08:52:23', '2025-10-17 08:52:23');
INSERT INTO `users` (`id`, `username`, `password`, `email`, `phone`, `avatar`, `status`, `audit_status`, `audit_remark`, `audit_time`, `auditor_id`, `created_at`, `updated_at`) VALUES (3, 'admin', '$2b$10$kIGOzfN78.GmTIRfMOLS9.QJLJfIYhkoDgpZ92D1GyjjSJgmEsaKe', NULL, NULL, NULL, 1, 1, NULL, NULL, NULL, '2025-10-17 09:02:01', '2025-10-17 09:02:01');
INSERT INTO `users` (`id`, `username`, `password`, `email`, `phone`, `avatar`, `status`, `audit_status`, `audit_remark`, `audit_time`, `auditor_id`, `created_at`, `updated_at`) VALUES (4, 'testuser', '$2b$10$nNcQ4Hzy5JDr.C6MRAxnXOJRk2q7wO98NKRc0MgWCINTCKyLUJmA.', 'test@example.com', NULL, NULL, 1, 0, NULL, NULL, NULL, '2025-10-18 19:29:18', '2025-10-18 19:29:18');
COMMIT;

-- ----------------------------
-- Table structure for v_offerwall_scenes
-- ----------------------------
DROP TABLE IF EXISTS `v_offerwall_scenes`;
undefined;

-- ----------------------------
-- Table structure for v_scene_tasks
-- ----------------------------
DROP TABLE IF EXISTS `v_scene_tasks`;
undefined;

-- ----------------------------
-- Records of v_scene_tasks
-- ----------------------------
BEGIN;
INSERT INTO `v_scene_tasks` (`scene_id`, `app_id`, `scene_code`, `scene_name`, `task_id`, `task_title`, `reward_points`, `task_type_name`, `priority`, `position`, `relation_status`) VALUES (8, 3, 'app_b', '任务中心', 4, '看广告最多可领315奖励币(0/20)', 35, '广告任务', 100, 1, 1);
INSERT INTO `v_scene_tasks` (`scene_id`, `app_id`, `scene_code`, `scene_name`, `task_id`, `task_title`, `reward_points`, `task_type_name`, `priority`, `position`, `relation_status`) VALUES (8, 3, 'app_b', '任务中心', 8, '访问并阅读你喜欢的内容(0/5)', 5, '广告任务', 100, 1, 1);
INSERT INTO `v_scene_tasks` (`scene_id`, `app_id`, `scene_code`, `scene_name`, `task_id`, `task_title`, `reward_points`, `task_type_name`, `priority`, `position`, `relation_status`) VALUES (8, 3, 'app_b', '任务中心', 9, '今日限时任务奖励(0/5)', 3, '广告任务', 100, 1, 1);
INSERT INTO `v_scene_tasks` (`scene_id`, `app_id`, `scene_code`, `scene_name`, `task_id`, `task_title`, `reward_points`, `task_type_name`, `priority`, `position`, `relation_status`) VALUES (8, 3, 'app_b', '任务中心', 10, '阅读2篇不同的文章(0/10)', 5, '广告任务', 100, 1, 1);
INSERT INTO `v_scene_tasks` (`scene_id`, `app_id`, `scene_code`, `scene_name`, `task_id`, `task_title`, `reward_points`, `task_type_name`, `priority`, `position`, `relation_status`) VALUES (8, 3, 'app_b', '任务中心', 11, '阅读3篇不同的文章(0/10)', 3, '广告任务', 100, 1, 1);
INSERT INTO `v_scene_tasks` (`scene_id`, `app_id`, `scene_code`, `scene_name`, `task_id`, `task_title`, `reward_points`, `task_type_name`, `priority`, `position`, `relation_status`) VALUES (8, 3, 'app_b', '任务中心', 12, '阅读2篇不同的文章(0/5)', 3, '广告任务', 100, 1, 1);
INSERT INTO `v_scene_tasks` (`scene_id`, `app_id`, `scene_code`, `scene_name`, `task_id`, `task_title`, `reward_points`, `task_type_name`, `priority`, `position`, `relation_status`) VALUES (8, 3, 'app_b', '任务中心', 13, '加载并访问3个页面(0/5)', 5, '广告任务', 100, 1, 1);
INSERT INTO `v_scene_tasks` (`scene_id`, `app_id`, `scene_code`, `scene_name`, `task_id`, `task_title`, `reward_points`, `task_type_name`, `priority`, `position`, `relation_status`) VALUES (8, 3, 'app_b', '任务中心', 14, '阅读2篇不同的文章(0/5)', 3, '广告任务', 100, 1, 1);
COMMIT;

SET FOREIGN_KEY_CHECKS = 1;
