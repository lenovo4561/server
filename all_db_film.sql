-- MySQL dump for database: jifen
-- Generated on: 2025/10/27 19:26:57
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
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '广告名称',
  `platform` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '广告平台',
  `ad_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '广告类型 video-视频 banner-横幅 interstitial-插屏 reward-激励',
  `ad_unit_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '广告单元ID',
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
-- Table structure for analytics_clicks
-- ----------------------------
DROP TABLE IF EXISTS `analytics_clicks`;
CREATE TABLE `analytics_clicks` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `session_id` varchar(100) NOT NULL COMMENT '会话ID',
  `task_id` int DEFAULT NULL COMMENT '关联的任务ID',
  `user_id` int DEFAULT NULL COMMENT '用户ID',
  `app_key` varchar(50) DEFAULT NULL COMMENT '应用标识',
  `element_tag` varchar(50) DEFAULT NULL COMMENT '元素标签',
  `element_id` varchar(100) DEFAULT NULL COMMENT '元素ID',
  `element_class` varchar(200) DEFAULT NULL COMMENT '元素class',
  `element_text` text COMMENT '元素文本',
  `element_href` varchar(500) DEFAULT NULL COMMENT '链接地址',
  `element_src` varchar(500) DEFAULT NULL COMMENT '资源地址',
  `element_dataset` json DEFAULT NULL COMMENT '元素dataset',
  `click_x` int DEFAULT NULL COMMENT '点击X坐标',
  `click_y` int DEFAULT NULL COMMENT '点击Y坐标',
  `page_x` int DEFAULT NULL COMMENT '页面X坐标',
  `page_y` int DEFAULT NULL COMMENT '页面Y坐标',
  `page_url` varchar(500) DEFAULT NULL COMMENT '页面URL',
  `click_time` bigint NOT NULL COMMENT '点击时间戳',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_session_id` (`session_id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='点击行为记录表';

-- ----------------------------
-- Records of analytics_clicks
-- ----------------------------
BEGIN;
INSERT INTO `analytics_clicks` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `element_tag`, `element_id`, `element_class`, `element_text`, `element_href`, `element_src`, `element_dataset`, `click_x`, `click_y`, `page_x`, `page_y`, `page_url`, `click_time`, `created_at`) VALUES (1, '1761550162656_nq40ppsw2', NULL, NULL, 'H5_DETAIL_PAGE', 'MAIN', NULL, 'page-content', 'What Sets Digital Tooth Replacement Approaches Apart from Traditional Ones?
Medical Care
07/17/2025
', NULL, NULL, [object Object], 330, 287, 330, 287, '', 1761550188152, '2025-10-27 07:29:49');
COMMIT;

-- ----------------------------
-- Table structure for analytics_events
-- ----------------------------
DROP TABLE IF EXISTS `analytics_events`;
CREATE TABLE `analytics_events` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `session_id` varchar(100) NOT NULL COMMENT '会话ID',
  `task_id` int DEFAULT NULL COMMENT '关联的任务ID',
  `user_id` int DEFAULT NULL COMMENT '用户ID',
  `app_key` varchar(50) DEFAULT NULL COMMENT '应用标识',
  `event_name` varchar(100) NOT NULL COMMENT '事件名称',
  `event_data` json DEFAULT NULL COMMENT '事件数据',
  `page_url` varchar(500) DEFAULT NULL COMMENT '页面URL',
  `event_time` bigint NOT NULL COMMENT '事件时间戳',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_session_id` (`session_id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_event_name` (`event_name`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=110 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户行为事件表';

-- ----------------------------
-- Records of analytics_events
-- ----------------------------
BEGIN;
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (1, '1761547135390_i6mbu1sce', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547515971, '2025-10-27 06:46:10');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (2, '1761547135390_i6mbu1sce', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547458089, '2025-10-27 06:46:10');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (3, '1761547135390_i6mbu1sce', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547459631, '2025-10-27 06:46:10');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (4, '1761547135390_i6mbu1sce', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547523178, '2025-10-27 06:46:10');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (5, '1761547135390_i6mbu1sce', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547572239, '2025-10-27 06:46:13');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (6, '1761547135390_i6mbu1sce', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547573716, '2025-10-27 06:46:17');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (7, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547583281, '2025-10-27 06:46:25');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (8, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547617904, '2025-10-27 06:46:57');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (9, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'reading_progress', [object Object], '', 1761547623281, '2025-10-27 06:47:03');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (10, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'reading_progress', [object Object], '', 1761547623844, '2025-10-27 06:47:06');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (11, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'reading_progress', [object Object], '', 1761547623981, '2025-10-27 06:47:06');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (12, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'scroll', [object Object], '', 1761547624031, '2025-10-27 06:47:06');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (13, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'scroll', [object Object], '', 1761547626779, '2025-10-27 06:47:10');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (14, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547627645, '2025-10-27 06:47:10');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (15, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547630128, '2025-10-27 06:47:10');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (16, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547631285, '2025-10-27 06:47:12');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (17, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547632361, '2025-10-27 06:47:12');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (18, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547633240, '2025-10-27 06:47:16');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (19, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547658503, '2025-10-27 06:47:40');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (20, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547659149, '2025-10-27 06:47:40');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (21, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547694155, '2025-10-27 06:48:16');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (22, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547694923, '2025-10-27 06:48:16');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (23, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547701063, '2025-10-27 06:48:22');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (24, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547701589, '2025-10-27 06:48:22');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (25, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547729481, '2025-10-27 06:48:52');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (26, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547729917, '2025-10-27 06:48:52');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (27, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547731299, '2025-10-27 06:48:52');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (28, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547731612, '2025-10-27 06:48:52');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (29, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547792227, '2025-10-27 06:49:54');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (30, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547840025, '2025-10-27 06:50:41');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (31, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547841476, '2025-10-27 06:50:45');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (32, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547871355, '2025-10-27 06:51:11');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (33, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547870745, '2025-10-27 06:51:11');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (34, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547871348, '2025-10-27 06:51:11');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (35, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547871987, '2025-10-27 06:51:11');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (36, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547871981, '2025-10-27 06:51:13');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (37, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547872443, '2025-10-27 06:51:15');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (38, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547891057, '2025-10-27 06:51:34');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (39, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547891581, '2025-10-27 06:51:34');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (40, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547898129, '2025-10-27 06:51:39');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (41, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761547900653, '2025-10-27 06:51:42');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (42, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547901082, '2025-10-27 06:51:42');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (43, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761547900647, '2025-10-27 06:51:43');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (44, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761548033678, '2025-10-27 06:53:55');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (45, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761548038479, '2025-10-27 06:54:00');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (46, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'reading_progress', [object Object], '', 1761548040794, '2025-10-27 06:54:00');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (47, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'reading_progress', [object Object], '', 1761548040860, '2025-10-27 06:54:00');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (48, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'scroll', [object Object], '', 1761548041674, '2025-10-27 06:54:03');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (49, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'scroll', [object Object], '', 1761548049077, '2025-10-27 06:54:09');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (50, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'scroll', [object Object], '', 1761548050097, '2025-10-27 06:54:12');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (51, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'scroll', [object Object], '', 1761548055754, '2025-10-27 06:54:15');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (52, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761548059598, '2025-10-27 06:54:22');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (53, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761548062074, '2025-10-27 06:54:23');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (54, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761548063235, '2025-10-27 06:54:23');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (55, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761549054684, '2025-10-27 07:10:54');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (56, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761549055803, '2025-10-27 07:10:58');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (57, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761549155129, '2025-10-27 07:12:37');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (58, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761549156118, '2025-10-27 07:12:37');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (59, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'reading_progress', [object Object], '', 1761549185860, '2025-10-27 07:13:06');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (60, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'reading_progress', [object Object], '', 1761549186267, '2025-10-27 07:13:06');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (61, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'reading_progress', [object Object], '', 1761549186359, '2025-10-27 07:13:06');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (62, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'reading_progress', [object Object], '', 1761549186421, '2025-10-27 07:13:06');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (63, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'scroll', [object Object], '', 1761549186667, '2025-10-27 07:13:06');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (64, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'reading_progress', [object Object], '', 1761549186943, '2025-10-27 07:13:07');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (65, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'scroll', [object Object], '', 1761549187760, '2025-10-27 07:13:10');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (66, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'scroll', [object Object], '', 1761549189361, '2025-10-27 07:13:10');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (67, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761549192133, '2025-10-27 07:13:14');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (68, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761549211887, '2025-10-27 07:13:31');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (69, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761549213403, '2025-10-27 07:13:34');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (70, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761549213908, '2025-10-27 07:13:34');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (71, '1761550031777_0m3v0cx4u', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761550035773, '2025-10-27 07:27:18');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (72, '1761550031777_0m3v0cx4u', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761550116004, '2025-10-27 07:28:36');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (73, '1761550031777_0m3v0cx4u', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761550116110, '2025-10-27 07:28:39');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (74, '1761550031777_0m3v0cx4u', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761550133047, '2025-10-27 07:28:54');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (75, '1761550031777_0m3v0cx4u', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761550133544, '2025-10-27 07:28:54');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (76, '1761550162656_nq40ppsw2', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761550166328, '2025-10-27 07:29:29');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (77, '1761550162656_nq40ppsw2', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761550185820, '2025-10-27 07:29:46');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (78, '1761550162656_nq40ppsw2', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761550188454, '2025-10-27 07:29:49');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (79, '1761550162656_nq40ppsw2', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761550189708, '2025-10-27 07:29:49');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (80, '1761550162656_nq40ppsw2', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761550191706, '2025-10-27 07:29:53');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (81, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761551115671, '2025-10-27 07:46:24');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (82, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761551129155, '2025-10-27 07:46:24');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (83, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761551144558, '2025-10-27 07:46:24');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (84, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761551186635, '2025-10-27 07:46:26');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (85, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761551187731, '2025-10-27 07:46:30');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (86, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761551449952, '2025-10-27 07:50:49');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (87, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761551450637, '2025-10-27 07:50:51');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (88, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761551658671, '2025-10-27 07:54:18');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (89, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761551661023, '2025-10-27 07:54:24');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (90, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761552491275, '2025-10-27 08:08:11');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (91, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761552492048, '2025-10-27 08:08:15');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (92, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761552546559, '2025-10-27 08:09:09');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (93, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761552546909, '2025-10-27 08:09:09');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (94, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761552613452, '2025-10-27 08:10:13');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (95, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761552614172, '2025-10-27 08:10:15');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (96, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761552618327, '2025-10-27 08:10:21');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (97, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761552618851, '2025-10-27 08:10:21');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (98, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761552623597, '2025-10-27 08:10:23');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (99, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761552624014, '2025-10-27 08:10:27');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (100, '1761558262377_s0c25g2g7', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761558263173, '2025-10-27 09:44:26');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (101, '1761558262377_s0c25g2g7', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761558273184, '2025-10-27 09:44:34');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (102, '1761558262377_s0c25g2g7', NULL, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761558274414, '2025-10-27 09:44:38');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (103, '1761558262377_s0c25g2g7', NULL, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761558337822, '2025-10-27 09:45:37');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (104, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761558338906, '2025-10-27 09:45:38');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (105, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_hide', [object Object], '', 1761558340901, '2025-10-27 09:45:42');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (106, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'page_show', [object Object], '', 1761558407924, '2025-10-27 09:46:47');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (107, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'reading_progress', [object Object], '', 1761558409330, '2025-10-27 09:46:50');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (108, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'scroll', [object Object], '', 1761558410075, '2025-10-27 09:46:50');
INSERT INTO `analytics_events` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `event_name`, `event_data`, `page_url`, `event_time`, `created_at`) VALUES (109, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'scroll', [object Object], '', 1761558411314, '2025-10-27 09:46:52');
COMMIT;

-- ----------------------------
-- Table structure for analytics_image_exposures
-- ----------------------------
DROP TABLE IF EXISTS `analytics_image_exposures`;
CREATE TABLE `analytics_image_exposures` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `session_id` varchar(100) NOT NULL COMMENT '会话ID',
  `task_id` int DEFAULT NULL COMMENT '关联的任务ID',
  `user_id` int DEFAULT NULL COMMENT '用户ID',
  `app_key` varchar(50) DEFAULT NULL COMMENT '应用标识',
  `image_src` varchar(500) NOT NULL COMMENT '图片URL',
  `image_alt` varchar(200) DEFAULT NULL COMMENT '图片alt',
  `image_title` varchar(200) DEFAULT NULL COMMENT '图片title',
  `image_id` varchar(100) DEFAULT NULL COMMENT '图片id',
  `image_class` varchar(200) DEFAULT NULL COMMENT '图片class',
  `image_width` int DEFAULT NULL COMMENT '图片宽度',
  `image_height` int DEFAULT NULL COMMENT '图片高度',
  `image_dataset` json DEFAULT NULL COMMENT '图片dataset',
  `page_url` varchar(500) DEFAULT NULL COMMENT '页面URL',
  `exposure_time` bigint NOT NULL COMMENT '曝光时间戳',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_session_id` (`session_id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='图片曝光记录表';

-- ----------------------------
-- Table structure for analytics_page_views
-- ----------------------------
DROP TABLE IF EXISTS `analytics_page_views`;
CREATE TABLE `analytics_page_views` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `session_id` varchar(100) NOT NULL COMMENT '会话ID',
  `task_id` int DEFAULT NULL COMMENT '关联的任务ID',
  `user_id` int DEFAULT NULL COMMENT '用户ID',
  `app_key` varchar(50) DEFAULT NULL COMMENT '应用标识',
  `page_url` varchar(500) NOT NULL COMMENT '页面URL',
  `page_pathname` varchar(200) DEFAULT NULL COMMENT '页面路径',
  `page_title` varchar(200) DEFAULT NULL COMMENT '页面标题',
  `referrer` varchar(500) DEFAULT NULL COMMENT '来源URL',
  `url_params` json DEFAULT NULL COMMENT 'URL参数',
  `ip_address` varchar(50) DEFAULT NULL COMMENT 'IP地址',
  `country` varchar(100) DEFAULT NULL COMMENT '国家',
  `country_code` varchar(10) DEFAULT NULL COMMENT '国家代码(ISO 3166-1 alpha-2)',
  `user_agent` varchar(500) DEFAULT NULL COMMENT 'User Agent',
  `device_type` varchar(20) DEFAULT NULL COMMENT '设备类型',
  `os_type` varchar(50) DEFAULT NULL COMMENT '操作系统',
  `browser_type` varchar(50) DEFAULT NULL COMMENT '浏览器类型',
  `platform` varchar(50) DEFAULT NULL COMMENT '平台',
  `language` varchar(20) DEFAULT NULL COMMENT '语言',
  `timezone` varchar(50) DEFAULT NULL COMMENT '时区',
  `screen_width` int DEFAULT NULL COMMENT '屏幕宽度',
  `screen_height` int DEFAULT NULL COMMENT '屏幕高度',
  `window_width` int DEFAULT NULL COMMENT '窗口宽度',
  `window_height` int DEFAULT NULL COMMENT '窗口高度',
  `device_pixel_ratio` decimal(3,2) DEFAULT NULL COMMENT '设备像素比',
  `latitude` decimal(10,7) DEFAULT NULL COMMENT '纬度',
  `longitude` decimal(10,7) DEFAULT NULL COMMENT '经度',
  `location_accuracy` int DEFAULT NULL COMMENT '位置精度',
  `load_time` int DEFAULT NULL COMMENT '页面加载时间',
  `stay_duration` int DEFAULT NULL COMMENT '停留时长',
  `view_time` bigint NOT NULL COMMENT '浏览时间戳',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_session_id` (`session_id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_country` (`country`),
  KEY `idx_country_code` (`country_code`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='页面浏览记录表';

-- ----------------------------
-- Records of analytics_page_views
-- ----------------------------
BEGIN;
INSERT INTO `analytics_page_views` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_url`, `page_pathname`, `page_title`, `referrer`, `url_params`, `ip_address`, `country`, `country_code`, `user_agent`, `device_type`, `os_type`, `browser_type`, `platform`, `language`, `timezone`, `screen_width`, `screen_height`, `window_width`, `window_height`, `device_pixel_ratio`, `latitude`, `longitude`, `location_accuracy`, `load_time`, `stay_duration`, `view_time`, `created_at`) VALUES (1, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 'http://127.0.0.1:7000/detail.html', '/detail.html', 'Article Detail', 'http://localhost:8080/', [object Object], '103.235.16.245', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36', 'desktop', 'Windows', 'Chrome', 'Win32', 'zh-CN', 'Asia/Shanghai', 2560, 1440, 2560, 1305, '1.00', NULL, NULL, NULL, 494, 482482, 1761547582138, '2025-10-27 06:46:25');
INSERT INTO `analytics_page_views` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_url`, `page_pathname`, `page_title`, `referrer`, `url_params`, `ip_address`, `country`, `country_code`, `user_agent`, `device_type`, `os_type`, `browser_type`, `platform`, `language`, `timezone`, `screen_width`, `screen_height`, `window_width`, `window_height`, `device_pixel_ratio`, `latitude`, `longitude`, `location_accuracy`, `load_time`, `stay_duration`, `view_time`, `created_at`) VALUES (2, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 'http://127.0.0.1:7000/detail.html', '/detail.html', 'Article Detail', 'http://localhost:8080/', [object Object], '103.235.16.245', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36', 'desktop', 'Windows', 'Chrome', 'Win32', 'zh-CN', 'Asia/Shanghai', 2560, 1440, 2560, 1305, '1.00', NULL, NULL, NULL, 350, 272862, 1761547790711, '2025-10-27 06:49:54');
INSERT INTO `analytics_page_views` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_url`, `page_pathname`, `page_title`, `referrer`, `url_params`, `ip_address`, `country`, `country_code`, `user_agent`, `device_type`, `os_type`, `browser_type`, `platform`, `language`, `timezone`, `screen_width`, `screen_height`, `window_width`, `window_height`, `device_pixel_ratio`, `latitude`, `longitude`, `location_accuracy`, `load_time`, `stay_duration`, `view_time`, `created_at`) VALUES (3, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 'http://127.0.0.1:7000/detail.html?taskId=17', '/detail.html', 'Article Detail', 'http://localhost:8080/', [object Object], '103.235.16.245', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36', 'desktop', 'Windows', 'Chrome', 'Win32', 'zh-CN', 'Asia/Shanghai', 2560, 1440, 2560, 1305, '1.00', NULL, NULL, NULL, 447, 1125095, 1761548032367, '2025-10-27 06:53:55');
INSERT INTO `analytics_page_views` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_url`, `page_pathname`, `page_title`, `referrer`, `url_params`, `ip_address`, `country`, `country_code`, `user_agent`, `device_type`, `os_type`, `browser_type`, `platform`, `language`, `timezone`, `screen_width`, `screen_height`, `window_width`, `window_height`, `device_pixel_ratio`, `latitude`, `longitude`, `location_accuracy`, `load_time`, `stay_duration`, `view_time`, `created_at`) VALUES (4, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 'http://127.0.0.1:7000/detail.html', '/detail.html', 'Article Detail', 'http://localhost:8080/', [object Object], '103.235.16.245', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36', 'desktop', 'Windows', 'Chrome', 'Win32', 'zh-CN', 'Asia/Shanghai', 2560, 1440, 2560, 1305, '1.00', NULL, NULL, NULL, 13449, 54662, 1761549173994, '2025-10-27 07:12:55');
INSERT INTO `analytics_page_views` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_url`, `page_pathname`, `page_title`, `referrer`, `url_params`, `ip_address`, `country`, `country_code`, `user_agent`, `device_type`, `os_type`, `browser_type`, `platform`, `language`, `timezone`, `screen_width`, `screen_height`, `window_width`, `window_height`, `device_pixel_ratio`, `latitude`, `longitude`, `location_accuracy`, `load_time`, `stay_duration`, `view_time`, `created_at`) VALUES (5, '1761550031777_0m3v0cx4u', 17, NULL, 'H5_DETAIL_PAGE', 'http://192.168.6.235:7000/detail.html?taskId=17', '/detail.html', 'Article Detail', '', [object Object], '103.235.16.245', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36', 'desktop', 'Windows', 'Chrome', 'Win32', 'zh-CN', 'Asia/Shanghai', 2560, 1440, 2560, 1305, '1.00', NULL, NULL, NULL, 447, NULL, 1761550032224, '2025-10-27 07:27:14');
INSERT INTO `analytics_page_views` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_url`, `page_pathname`, `page_title`, `referrer`, `url_params`, `ip_address`, `country`, `country_code`, `user_agent`, `device_type`, `os_type`, `browser_type`, `platform`, `language`, `timezone`, `screen_width`, `screen_height`, `window_width`, `window_height`, `device_pixel_ratio`, `latitude`, `longitude`, `location_accuracy`, `load_time`, `stay_duration`, `view_time`, `created_at`) VALUES (6, '1761550149593_0up128x0x', NULL, NULL, 'H5_DETAIL_PAGE', 'http://127.0.0.1:7000/detail.html', '/detail.html', 'Article Detail', '', [object Object], '103.235.16.245', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36', 'desktop', 'Windows', 'Chrome', 'Win32', 'zh-CN', 'Asia/Shanghai', 2560, 1440, 2560, 1305, '1.00', NULL, NULL, NULL, 384, 13040, 1761550149978, '2025-10-27 07:29:12');
INSERT INTO `analytics_page_views` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_url`, `page_pathname`, `page_title`, `referrer`, `url_params`, `ip_address`, `country`, `country_code`, `user_agent`, `device_type`, `os_type`, `browser_type`, `platform`, `language`, `timezone`, `screen_width`, `screen_height`, `window_width`, `window_height`, `device_pixel_ratio`, `latitude`, `longitude`, `location_accuracy`, `load_time`, `stay_duration`, `view_time`, `created_at`) VALUES (7, '1761550162656_nq40ppsw2', NULL, NULL, 'H5_DETAIL_PAGE', 'http://192.168.6.235:7000/detail.html', '/detail.html', 'Article Detail', '', [object Object], '103.235.16.245', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36', 'desktop', 'Windows', 'Chrome', 'Win32', 'zh-CN', 'Asia/Shanghai', 2560, 1440, 2560, 1305, '1.00', NULL, NULL, NULL, 269, NULL, 1761550162925, '2025-10-27 07:29:25');
INSERT INTO `analytics_page_views` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_url`, `page_pathname`, `page_title`, `referrer`, `url_params`, `ip_address`, `country`, `country_code`, `user_agent`, `device_type`, `os_type`, `browser_type`, `platform`, `language`, `timezone`, `screen_width`, `screen_height`, `window_width`, `window_height`, `device_pixel_ratio`, `latitude`, `longitude`, `location_accuracy`, `load_time`, `stay_duration`, `view_time`, `created_at`) VALUES (8, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 'http://192.168.6.235:7000/detail.html?taskId=17', '/detail.html', 'Article Detail', '', [object Object], '103.235.16.245', NULL, NULL, 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', 'mobile', 'MacOS', 'Safari', 'Win32', 'zh-CN', 'Asia/Shanghai', 390, 844, 390, 844, '3.00', NULL, NULL, NULL, 464, 7297636, 1761551115186, '2025-10-27 07:46:24');
INSERT INTO `analytics_page_views` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_url`, `page_pathname`, `page_title`, `referrer`, `url_params`, `ip_address`, `country`, `country_code`, `user_agent`, `device_type`, `os_type`, `browser_type`, `platform`, `language`, `timezone`, `screen_width`, `screen_height`, `window_width`, `window_height`, `device_pixel_ratio`, `latitude`, `longitude`, `location_accuracy`, `load_time`, `stay_duration`, `view_time`, `created_at`) VALUES (9, '1761558262377_s0c25g2g7', NULL, NULL, 'H5_DETAIL_PAGE', 'http://192.168.6.235:7000/detail.html?id=32', '/detail.html', 'Article Detail', 'http://192.168.6.235:7000/', [object Object], '103.235.16.245', 'HK', 'HK', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36', 'desktop', 'Windows', 'Chrome', 'Win32', 'zh-CN', 'Asia/Shanghai', 2560, 1440, 2560, 1305, '1.00', NULL, NULL, NULL, 252, 76516, 1761558262629, '2025-10-27 09:44:26');
COMMIT;

-- ----------------------------
-- Table structure for analytics_sessions
-- ----------------------------
DROP TABLE IF EXISTS `analytics_sessions`;
CREATE TABLE `analytics_sessions` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `session_id` varchar(100) NOT NULL COMMENT '会话ID',
  `task_id` int DEFAULT NULL COMMENT '关联的任务ID',
  `user_id` int DEFAULT NULL COMMENT '用户ID',
  `app_key` varchar(50) DEFAULT NULL COMMENT '应用标识',
  `page_views` int DEFAULT '0' COMMENT '页面浏览次数',
  `click_count` int DEFAULT '0' COMMENT '点击次数',
  `image_exposures` int DEFAULT '0' COMMENT '图片曝光次数',
  `total_events` int DEFAULT '0' COMMENT '总事件数',
  `session_start` bigint DEFAULT NULL COMMENT '会话开始时间戳',
  `session_end` bigint DEFAULT NULL COMMENT '会话结束时间戳',
  `session_duration` int DEFAULT NULL COMMENT '会话时长',
  `device_type` varchar(20) DEFAULT NULL COMMENT '设备类型',
  `os_type` varchar(50) DEFAULT NULL COMMENT '操作系统',
  `browser_type` varchar(50) DEFAULT NULL COMMENT '浏览器类型',
  `ip_address` varchar(50) DEFAULT NULL COMMENT 'IP地址',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `session_id` (`session_id`),
  UNIQUE KEY `uk_session_id` (`session_id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='会话汇总表';

-- ----------------------------
-- Records of analytics_sessions
-- ----------------------------
BEGIN;
INSERT INTO `analytics_sessions` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_views`, `click_count`, `image_exposures`, `total_events`, `session_start`, `session_end`, `session_duration`, `device_type`, `os_type`, `browser_type`, `ip_address`, `created_at`, `updated_at`) VALUES (1, '1761547135390_i6mbu1sce', NULL, NULL, 'H5_DETAIL_PAGE', 0, 0, 0, 7, 1761547515971, 1761547579799, 63828, NULL, NULL, NULL, NULL, '2025-10-27 06:46:10', '2025-10-27 06:46:19');
INSERT INTO `analytics_sessions` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_views`, `click_count`, `image_exposures`, `total_events`, `session_start`, `session_end`, `session_duration`, `device_type`, `os_type`, `browser_type`, `ip_address`, `created_at`, `updated_at`) VALUES (2, '1761547581644_6aj8t2kc4', NULL, NULL, 'H5_DETAIL_PAGE', 1, 0, 0, 31, 1761547582138, 1761548064126, 481988, 'desktop', 'Windows', 'Chrome', '103.235.16.245', '2025-10-27 06:46:25', '2025-10-27 06:54:24');
INSERT INTO `analytics_sessions` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_views`, `click_count`, `image_exposures`, `total_events`, `session_start`, `session_end`, `session_duration`, `device_type`, `os_type`, `browser_type`, `ip_address`, `created_at`, `updated_at`) VALUES (3, '1761547790361_mqed11ctn', NULL, NULL, 'H5_DETAIL_PAGE', 1, 0, 0, 12, 1761547790711, 1761548063223, 272512, 'desktop', 'Windows', 'Chrome', '103.235.16.245', '2025-10-27 06:49:54', '2025-10-27 06:54:23');
INSERT INTO `analytics_sessions` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_views`, `click_count`, `image_exposures`, `total_events`, `session_start`, `session_end`, `session_duration`, `device_type`, `os_type`, `browser_type`, `ip_address`, `created_at`, `updated_at`) VALUES (4, '1761548031920_efk9plz1b', 17, NULL, 'H5_DETAIL_PAGE', 1, 0, 0, 15, 1761548032367, 1761549157015, 1124648, 'desktop', 'Windows', 'Chrome', '103.235.16.245', '2025-10-27 06:53:55', '2025-10-27 07:12:37');
INSERT INTO `analytics_sessions` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_views`, `click_count`, `image_exposures`, `total_events`, `session_start`, `session_end`, `session_duration`, `device_type`, `os_type`, `browser_type`, `ip_address`, `created_at`, `updated_at`) VALUES (5, '1761549160545_4k8g9ztck', NULL, NULL, 'H5_DETAIL_PAGE', 1, 0, 0, 14, 1761549173994, 1761549215207, 41213, 'desktop', 'Windows', 'Chrome', '103.235.16.245', '2025-10-27 07:12:55', '2025-10-27 07:13:35');
INSERT INTO `analytics_sessions` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_views`, `click_count`, `image_exposures`, `total_events`, `session_start`, `session_end`, `session_duration`, `device_type`, `os_type`, `browser_type`, `ip_address`, `created_at`, `updated_at`) VALUES (6, '1761550031777_0m3v0cx4u', 17, NULL, 'H5_DETAIL_PAGE', 1, 0, 0, 6, 1761550032224, 1761550133544, 101320, 'desktop', 'Windows', 'Chrome', '103.235.16.245', '2025-10-27 07:27:14', '2025-10-27 07:28:54');
INSERT INTO `analytics_sessions` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_views`, `click_count`, `image_exposures`, `total_events`, `session_start`, `session_end`, `session_duration`, `device_type`, `os_type`, `browser_type`, `ip_address`, `created_at`, `updated_at`) VALUES (7, '1761550149593_0up128x0x', NULL, NULL, 'H5_DETAIL_PAGE', 1, 0, 0, 2, 1761550149978, 1761550162633, 12655, 'desktop', 'Windows', 'Chrome', '103.235.16.245', '2025-10-27 07:29:12', '2025-10-27 07:29:22');
INSERT INTO `analytics_sessions` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_views`, `click_count`, `image_exposures`, `total_events`, `session_start`, `session_end`, `session_duration`, `device_type`, `os_type`, `browser_type`, `ip_address`, `created_at`, `updated_at`) VALUES (8, '1761550162656_nq40ppsw2', NULL, NULL, 'H5_DETAIL_PAGE', 1, 1, 0, 7, 1761550162925, 1761550191706, 28781, 'desktop', 'Windows', 'Chrome', '103.235.16.245', '2025-10-27 07:29:25', '2025-10-27 07:29:53');
INSERT INTO `analytics_sessions` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_views`, `click_count`, `image_exposures`, `total_events`, `session_start`, `session_end`, `session_duration`, `device_type`, `os_type`, `browser_type`, `ip_address`, `created_at`, `updated_at`) VALUES (9, '1761551114722_n26vya0mi', 17, NULL, 'H5_DETAIL_PAGE', 1, 0, 0, 27, 1761551115186, 1761558412358, 7297172, 'mobile', 'MacOS', 'Safari', '103.235.16.245', '2025-10-27 07:46:24', '2025-10-27 09:46:52');
INSERT INTO `analytics_sessions` (`id`, `session_id`, `task_id`, `user_id`, `app_key`, `page_views`, `click_count`, `image_exposures`, `total_events`, `session_start`, `session_end`, `session_duration`, `device_type`, `os_type`, `browser_type`, `ip_address`, `created_at`, `updated_at`) VALUES (10, '1761558262377_s0c25g2g7', NULL, NULL, 'H5_DETAIL_PAGE', 1, 0, 0, 6, 1761558262629, 1761558338893, 76264, 'desktop', 'Windows', 'Chrome', '103.235.16.245', '2025-10-27 09:44:26', '2025-10-27 09:45:38');
COMMIT;

-- ----------------------------
-- Table structure for apps
-- ----------------------------
DROP TABLE IF EXISTS `apps`;
CREATE TABLE `apps` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '应用ID',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '应用名称',
  `package_name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '包名(Android:com.xxx iOS:bundleId)',
  `platform` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '平台:android|ios|web',
  `icon_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '应用图标URL',
  `callback_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '回调地址，用于任务完成后通知应用',
  `app_key` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'APP密钥(用于API认证)',
  `app_secret` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'APP秘钥',
  `client_id` int unsigned NOT NULL COMMENT '所属客户ID',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态:0-禁用 1-启用',
  `enable_whitelist` tinyint NOT NULL DEFAULT '0' COMMENT '是否启用白名单',
  `ip_whitelist` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci COMMENT 'IP白名单(逗号分隔)',
  `enable_statistics` tinyint NOT NULL DEFAULT '1' COMMENT '是否启用统计',
  `default_language` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'zh_CN' COMMENT '默认语言',
  `default_region` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'CN' COMMENT '默认地区',
  `extra_config` json DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `remark` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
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
INSERT INTO `apps` (`id`, `name`, `package_name`, `platform`, `icon_url`, `callback_url`, `app_key`, `app_secret`, `client_id`, `status`, `enable_whitelist`, `ip_whitelist`, `enable_statistics`, `default_language`, `default_region`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (3, '渣渣电影', 'http://localhost:8080/', 'web', 'http://localhost:4000/images/avatar/monkey.png', 'http://localhost:4000/api/task/callback', '804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512', '804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512', 1, 1, 0, NULL, 1, 'zh_CN', 'CN', NULL, '', '2025-10-18 16:31:11', '2025-10-27 03:22:49');
COMMIT;

-- ----------------------------
-- Table structure for offerwall_configs
-- ----------------------------
DROP TABLE IF EXISTS `offerwall_configs`;
CREATE TABLE `offerwall_configs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '配置ID',
  `app_id` int unsigned NOT NULL COMMENT '所属应用ID',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '内容名称',
  `type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'offerwall_plus' COMMENT '类型:offerwall_plus-积分墙Plus popup-弹窗信息',
  `platform` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'iOS' COMMENT '平台:iOS|android|web',
  `icon_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图标URL',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态:0-禁用 1-启用 2-锁定',
  `is_test` tinyint NOT NULL DEFAULT '0' COMMENT '是否测试模式:0-否 1-是',
  `currency_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '虚拟货币类型:coin-金币 points-积分 diamond-钻石',
  `exchange_rate_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'default' COMMENT '汇率类型:default-默认 custom-自定义 tiered-分级 percentage-百分比',
  `exchange_rate_value` decimal(10,4) DEFAULT '1.0000' COMMENT '汇率值',
  `currency_icon` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '货币图标URL',
  `currency_icon_name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '货币图标文件名',
  `theme` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'clean' COMMENT '主题:clean|bw|deep_blue|tappy|tapout',
  `default_image` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '默认图片URL',
  `default_image_name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '默认图片文件名',
  `promo_image` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '促销图片URL',
  `promo_image_name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '促销图片文件名',
  `title_text` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '文本' COMMENT '标题文本标签',
  `title_color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#333333' COMMENT '标题文字颜色',
  `title_bg` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#ffffff' COMMENT '标题背景颜色',
  `ad_text` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '标题' COMMENT '广告文本标签',
  `ad_text_color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#333333' COMMENT '广告标题颜色',
  `ad_content` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '内容' COMMENT '广告内容标签',
  `ad_content_color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#666666' COMMENT '广告内容颜色',
  `ad_bg` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '边缘' COMMENT '广告边缘标签',
  `ad_bg_color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#eaeaea' COMMENT '广告边缘颜色(border-bottom)',
  `ad_inner_bg` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '背景' COMMENT '广告背景标签',
  `ad_inner_bg_color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#f9f9f9' COMMENT '广告图片背景颜色(整体背景)',
  `task_item_bg` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#16213e' COMMENT '任务条目背景色(广告背景)',
  `ad_button_text` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '文本' COMMENT '按钮文本标签',
  `ad_button_text_color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#ffffff' COMMENT '按钮文字颜色',
  `ad_button_bg` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '背景' COMMENT '按钮背景标签',
  `ad_button_color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#999999' COMMENT '按钮背景颜色',
  `vc_reward_text` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '文本' COMMENT 'VC奖励文本标签',
  `vc_reward_color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#808080' COMMENT 'VC奖励文字颜色',
  `vc_reward_bg` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#f0f0f0' COMMENT 'VC奖励背景颜色',
  `background` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '背景' COMMENT '底部背景标签',
  `background_color` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '#d2d2d2' COMMENT '底部背景颜色(任务项背景)',
  `positions` json DEFAULT NULL COMMENT '【已废弃】请使用offerwall_scene_relations表',
  `auto_refresh` tinyint NOT NULL DEFAULT '0' COMMENT '自动刷新:0-否 1-是',
  `display_count` int NOT NULL DEFAULT '10' COMMENT '显示数量',
  `extra_config` json DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `remark` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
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
INSERT INTO `offerwall_configs` (`id`, `app_id`, `name`, `type`, `platform`, `icon_url`, `status`, `is_test`, `currency_type`, `exchange_rate_type`, `exchange_rate_value`, `currency_icon`, `currency_icon_name`, `theme`, `default_image`, `default_image_name`, `promo_image`, `promo_image_name`, `title_text`, `title_color`, `title_bg`, `ad_text`, `ad_text_color`, `ad_content`, `ad_content_color`, `ad_bg`, `ad_bg_color`, `ad_inner_bg`, `ad_inner_bg_color`, `task_item_bg`, `ad_button_text`, `ad_button_text_color`, `ad_button_bg`, `ad_button_color`, `vc_reward_text`, `vc_reward_color`, `vc_reward_bg`, `background`, `background_color`, `positions`, `auto_refresh`, `display_count`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (4, 3, '测试', 'offerwall_plus', 'iOS', '', 2, 0, 'coin', 'default', '1.0000', '', 'currency_bnw.png', 'bw', 'http://localhost:3000/uploads/file-1761144111577-59544939.png', '1840f05e-12ff-4310-9f63-304232c17dd7.png', '', NULL, '文本', '#ffffff', '#B86868', '广告任务', '#eef3ff', '每日获取大量奖励币', '#eef3ff', '边缘', '#4b5e7b', '#4b5e7b', '#f9f9f9', '#16213e', '文本', '#ffffff', '背景', '#F10E0E', '文本', '#cccccc', '#4b5e7b', '背景', '#16213E', NULL, 0, 10, NULL, NULL, '2025-10-18 16:36:20', '2025-10-21 23:52:33');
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
  `display_strategy` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'priority' COMMENT '展示策略:priority-优先级 random-随机 rotation-轮播',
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
INSERT INTO `offerwall_template_styles` (`id`, `template_id`, `channel`, `template_name`, `section_title`, `section_subtitle`, `section_background_color`, `section_border_color`, `section_border_width`, `section_border_radius`, `task_card_background`, `task_card_border_radius`, `task_card_padding`, `task_card_margin`, `task_title_color`, `task_title_font_size`, `task_title_font_weight`, `reward_color`, `reward_font_size`, `reward_icon`, `button_background`, `button_text_color`, `button_border_radius`, `button_padding`, `button_text`, `button_completed_text`, `button_completed_background`, `progress_bar_height`, `progress_bar_background`, `progress_bar_fill_color`, `progress_bar_border_radius`, `task_icon_size`, `task_icon_border_radius`, `text_secondary_color`, `divider_color`, `status`, `created_at`, `updated_at`) VALUES (1, NULL, 'default', '默认广告任务样式', '广告任务', '每天获取大量奖励币', '#2a1a1f', '#dd2727', '2px', '12px', 'rgba(42, 26, 31, 0.8)', '8px', '12px', '0 0 10px 0', '#ffffff', '14px', 'normal', '#ffb400', '14px', '🪙', 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', '#ffffff', '20px', '8px 20px', '去完成', '已完成', '#666666', '4px', 'rgba(255,255,255,0.1)', 'linear-gradient(90deg, #f093fb 0%, #f5576c 100%)', '2px', '40px', '8px', '#999999', 'rgba(255,255,255,0.1)', 1, '2025-10-22 05:35:45', '2025-10-22 05:35:45');
COMMIT;

-- ----------------------------
-- Table structure for permissions
-- ----------------------------
DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '权限ID',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '权限名称',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '权限编码',
  `type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '权限类型 menu-菜单 button-按钮 api-接口',
  `parent_id` int unsigned DEFAULT NULL COMMENT '父级权限ID',
  `path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '路径/接口地址',
  `method` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'HTTP方法',
  `icon` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图标',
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
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (1, '用户管理', 'user:manage', 'menu', NULL, '/users', NULL, 'user', 1, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (2, '用户列表', 'user:list', 'api', 1, '/api/users', 'GET', NULL, 1, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (3, '用户详情', 'user:view', 'api', 1, '/api/users/:id', 'GET', NULL, 2, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (4, '创建用户', 'user:create', 'button', 1, NULL, NULL, NULL, 3, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (5, '更新用户', 'user:update', 'button', 1, NULL, NULL, NULL, 4, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (6, '删除用户', 'user:delete', 'button', 1, NULL, NULL, NULL, 5, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (7, '角色管理', 'role:manage', 'menu', NULL, '/roles', NULL, 'team', 2, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (8, '角色列表', 'role:list', 'api', 7, '/api/roles', 'GET', NULL, 1, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (9, '角色详情', 'role:view', 'api', 7, '/api/roles/:id', 'GET', NULL, 2, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (10, '创建角色', 'role:create', 'button', 7, NULL, NULL, NULL, 3, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (11, '更新角色', 'role:update', 'button', 7, NULL, NULL, NULL, 4, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (12, '删除角色', 'role:delete', 'button', 7, NULL, NULL, NULL, 5, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (13, '分配权限', 'role:assign', 'button', 7, NULL, NULL, NULL, 6, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (14, '权限管理', 'permission:manage', 'menu', NULL, '/permissions', NULL, 'lock', 3, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (15, '权限列表', 'permission:list', 'api', 14, '/api/permissions', 'GET', NULL, 1, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (16, '权限详情', 'permission:view', 'api', 14, '/api/permissions/:id', 'GET', NULL, 2, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (17, '创建权限', 'permission:create', 'button', 14, NULL, NULL, NULL, 3, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (18, '更新权限', 'permission:update', 'button', 14, NULL, NULL, NULL, 4, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `permissions` (`id`, `name`, `code`, `type`, `parent_id`, `path`, `method`, `icon`, `sort`, `status`, `created_at`, `updated_at`) VALUES (19, '删除权限', 'permission:delete', 'button', 14, NULL, NULL, NULL, 5, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
COMMIT;

-- ----------------------------
-- Table structure for points_logs
-- ----------------------------
DROP TABLE IF EXISTS `points_logs`;
CREATE TABLE `points_logs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `change_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '变动类型 earn-获得 use-使用 freeze-冻结 unfreeze-解冻',
  `change_amount` int NOT NULL COMMENT '变动金额',
  `before_points` int NOT NULL COMMENT '变动前积分',
  `after_points` int NOT NULL COMMENT '变动后积分',
  `source_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '来源类型 task-任务 signin-签到 ad-广告 exchange-兑换 admin-管理员操作',
  `source_id` int unsigned DEFAULT NULL COMMENT '来源ID',
  `remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注说明',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `points_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分变动记录表';

-- ----------------------------
-- Records of points_logs
-- ----------------------------
BEGIN;
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (3, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章(0/5)', '2025-10-24 09:10:27', '2025-10-24 09:10:27');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (4, 55, 'earn', 0, 0, 0, 'task', 10, '完成任务：阅读2篇不同的文章(0/10)', '2025-10-24 09:11:15', '2025-10-24 09:11:15');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (5, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章(0/5)', '2025-10-24 09:44:47', '2025-10-24 09:44:47');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (6, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章(0/5)', '2025-10-24 09:47:24', '2025-10-24 09:47:24');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (7, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章(0/5)', '2025-10-24 09:52:47', '2025-10-24 09:52:47');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (8, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章(0/5)', '2025-10-24 10:42:10', '2025-10-24 10:42:10');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (9, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章(0/5)', '2025-10-24 10:47:15', '2025-10-24 10:47:15');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (10, 55, 'earn', 0, 0, 0, 'task', 10, '完成任务：阅读2篇不同的文章(0/10)', '2025-10-24 10:56:59', '2025-10-24 10:56:59');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (11, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章(0/5)', '2025-10-24 10:57:53', '2025-10-24 10:57:53');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (12, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章', '2025-10-27 02:34:49', '2025-10-27 02:34:49');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (13, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章', '2025-10-27 02:38:38', '2025-10-27 02:38:38');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (14, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章', '2025-10-27 02:46:58', '2025-10-27 02:46:58');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (15, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章', '2025-10-27 02:51:46', '2025-10-27 02:51:46');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (16, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章', '2025-10-27 02:57:59', '2025-10-27 02:57:59');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (17, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章', '2025-10-27 02:59:36', '2025-10-27 02:59:36');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (18, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章', '2025-10-27 03:18:10', '2025-10-27 03:18:10');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (19, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章', '2025-10-27 03:25:48', '2025-10-27 03:25:48');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (20, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章', '2025-10-27 03:39:12', '2025-10-27 03:39:12');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (21, 55, 'earn', 0, 0, 0, 'task', 14, '完成任务：阅读2篇不同的文章', '2025-10-27 03:53:50', '2025-10-27 03:53:50');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (22, 55, 'earn', 3, 0, 3, 'task', 14, '完成任务：阅读2篇不同的文章', '2025-10-27 04:12:56', '2025-10-27 04:12:56');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (23, 55, 'earn', 5, 3, 8, 'task', 13, '完成任务：加载并访问3个页面', '2025-10-27 06:47:33', '2025-10-27 06:47:33');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (24, 55, 'earn', 5, 8, 13, 'task', 13, '完成任务：加载并访问3个页面', '2025-10-27 06:50:41', '2025-10-27 06:50:41');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (25, 55, 'earn', 5, 13, 18, 'task', 17, '完成任务：内部-广告位代码部署', '2025-10-27 06:54:19', '2025-10-27 06:54:19');
INSERT INTO `points_logs` (`id`, `user_id`, `change_type`, `change_amount`, `before_points`, `after_points`, `source_type`, `source_id`, `remark`, `created_at`, `updated_at`) VALUES (26, 55, 'earn', 5, 18, 23, 'task', 13, '完成任务：加载并访问3个页面', '2025-10-27 07:14:22', '2025-10-27 07:14:22');
COMMIT;

-- ----------------------------
-- Table structure for reward_callbacks
-- ----------------------------
DROP TABLE IF EXISTS `reward_callbacks`;
CREATE TABLE `reward_callbacks` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `order_id` varchar(50) NOT NULL COMMENT '订单ID（唯一标识）',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `task_id` int unsigned NOT NULL COMMENT '任务ID',
  `reward_points` int NOT NULL DEFAULT '0' COMMENT '奖励积分',
  `task_total_count` int NOT NULL DEFAULT '0' COMMENT '任务总次数',
  `task_completed_count` int NOT NULL DEFAULT '0' COMMENT '任务已完成次数',
  `callback_timestamp` bigint NOT NULL DEFAULT '0' COMMENT '回调时间戳(毫秒)',
  `timezone` varchar(50) NOT NULL DEFAULT 'Asia/Shanghai' COMMENT '时区',
  `callback_url` varchar(255) DEFAULT NULL COMMENT '回调地址',
  `callback_status` tinyint NOT NULL DEFAULT '0' COMMENT '回调状态：0-待通知 1-成功 2-失败',
  `retry_count` int NOT NULL DEFAULT '0' COMMENT '重试次数',
  `max_retry` int NOT NULL DEFAULT '3' COMMENT '最大重试次数',
  `last_callback_time` datetime DEFAULT NULL COMMENT '最后一次回调时间',
  `callback_response` text COMMENT '回调响应内容',
  `error_message` text COMMENT '错误信息',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_callback_status` (`callback_status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='奖励回调通知表';

-- ----------------------------
-- Records of reward_callbacks
-- ----------------------------
BEGIN;
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (1, 'ORD1761297027944r0v8fg8r5', 55, 14, 0, 0, 1, 1761297027945, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-24 09:10:27', '2025-10-24 09:10:27');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (2, 'ORD17612970758111tibjhhij', 55, 10, 0, 0, 1, 1761297075814, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-24 09:11:15', '2025-10-24 09:11:15');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (3, 'ORD1761299087506g6ek6gkvv', 55, 14, 0, 0, 2, 1761299087508, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-24 09:44:47', '2025-10-24 09:44:47');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (4, 'ORD176129924434041zpweyil', 55, 14, 0, 0, 3, 1761299244342, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-24 09:47:24', '2025-10-24 09:47:24');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (5, 'ORD17612995670696xv8qbkpg', 55, 14, 0, 0, 4, 1761299567072, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-24 09:52:47', '2025-10-24 09:52:47');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (6, 'ORD176130253089120uhfqz2o', 55, 14, 0, 0, 5, 1761302530893, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-24 10:42:10', '2025-10-24 10:42:10');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (7, 'ORD1761302835768jgn9pxhg3', 55, 14, 0, 0, 2, 1761302835769, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-24 10:47:15', '2025-10-24 10:47:15');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (8, 'ORD1761303419428fhrbu296b', 55, 10, 0, 0, 2, 1761303419429, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-24 10:56:59', '2025-10-24 10:56:59');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (9, 'ORD1761303473049gom0riuou', 55, 14, 0, 0, 3, 1761303473051, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-24 10:57:53', '2025-10-24 10:57:53');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (10, 'ORD1761532489972t2d9bkzxu', 55, 14, 0, 0, 4, 1761532489974, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-27 02:34:49', '2025-10-27 02:34:49');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (11, 'ORD1761532718548eq8xbhum1', 55, 14, 0, 0, 5, 1761532718550, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-27 02:38:38', '2025-10-27 02:38:38');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (12, 'ORD1761533218399mlqkt784r', 55, 14, 0, 0, 6, 1761533218402, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-27 02:46:58', '2025-10-27 02:46:58');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (13, 'ORD1761533506545h15j657da', 55, 14, 0, 0, 1, 1761533506547, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-27 02:51:46', '2025-10-27 02:51:46');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (14, 'ORD1761533879821ihy9hbikn', 55, 14, 0, 0, 2, 1761533879823, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-27 02:57:59', '2025-10-27 02:57:59');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (15, 'ORD1761533976470ieh0gkp4u', 55, 14, 0, 0, 3, 1761533976472, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 0, 0, 3, NULL, NULL, NULL, '2025-10-27 02:59:36', '2025-10-27 02:59:36');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (16, 'ORD1761535090038oz0m7c8oc', 55, 14, 0, 0, 4, 1761535090041, 'Asia/Shanghai', 'http://localhost:8080/api/client/reward-callback', 2, 0, 3, NULL, '{"error":"Request failed with status code 404","stack":"AxiosError: Request failed with status code 404\\n    at settle (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\node_modules\\\\axios\\\\lib\\\\core\\\\settle.js:19:12)\\n    at Unzip.handleStreamEnd (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\node_modules\\\\axios\\\\lib\\\\adapters\\\\http.js:617:11)\\n    at Unzip.emit (node:events:530:35)\\n    at Unzip.emit (node:domain:489:12)\\n    at endReadableNT (node:internal/streams/readable:1698:12)\\n    at processTicksAndRejections (node:internal/process/task_queues:90:21)\\n    at Axios.request (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\node_modules\\\\axios\\\\lib\\\\core\\\\Axios.js:45:41)\\n    at processTicksAndRejections (node:internal/process/task_queues:105:5)\\n    at async TaskTokenService.verifyAndCompleteTask (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\src\\\\services\\\\taskToken.service.ts:479:36)\\n    at async TaskTokenController.verifyAndCompleteTask (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\src\\\\controllers\\\\taskToken.controller.ts:81:22)\\n    at async C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\src\\\\utils\\\\koa-adapter.ts:124:7\\n    at async signatureCheck (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\src\\\\routes\\\\offerwall.routes.ts:46:5)\\n    at async serve (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\node_modules\\\\koa-static\\\\index.js:53:9)\\n    at async logger (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\node_modules\\\\koa-logger\\\\index.js:130:7)\\n    at async bodyParser (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\node_modules\\\\koa-bodyparser\\\\index.js:78:5)\\n    at async cors (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\node_modules\\\\@koa\\\\cors\\\\index.js:109:16)"}', NULL, '2025-10-27 03:18:10', '2025-10-27 03:18:10');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (17, 'ORD1761535548377to3dtlepf', 55, 14, 0, 0, 5, 1761535548379, 'Asia/Shanghai', 'http://localhost:4000/api/task/callback', 2, 0, 3, NULL, '{"error":"客户端回调失败: 数据库查询失败","stack":"Error: 客户端回调失败: 数据库查询失败\\n    at TaskTokenService.verifyAndCompleteTask (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\src\\\\services\\\\taskToken.service.ts:516:19)\\n    at processTicksAndRejections (node:internal/process/task_queues:105:5)\\n    at async TaskTokenController.verifyAndCompleteTask (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\src\\\\controllers\\\\taskToken.controller.ts:81:22)\\n    at async C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\src\\\\utils\\\\koa-adapter.ts:124:7\\n    at async signatureCheck (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\src\\\\routes\\\\offerwall.routes.ts:46:5)\\n    at async serve (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\node_modules\\\\koa-static\\\\index.js:53:9)\\n    at async logger (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\node_modules\\\\koa-logger\\\\index.js:130:7)\\n    at async bodyParser (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\node_modules\\\\koa-bodyparser\\\\index.js:78:5)\\n    at async cors (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\node_modules\\\\@koa\\\\cors\\\\index.js:109:16)\\n    at async errorHandler (C:\\\\Users\\\\Administrator\\\\Desktop\\\\积分墙项目\\\\server\\\\src\\\\middleware\\\\error.middleware.ts:6:5)"}', NULL, '2025-10-27 03:25:48', '2025-10-27 03:25:48');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (18, 'ORD176153635209986jxuawtz', 55, 14, 0, 0, 6, 1761536352101, 'Asia/Shanghai', 'http://localhost:4000/api/task/callback', 1, 0, 3, NULL, '{"success":true,"message":"ok","data":{"userId":55,"orderId":"ORD176153635209986jxuawtz","taskId":"14","coins":0,"newBalance":310,"totalEarned":310,"completedCount":6,"totalCount":0,"processTime":8,"timestamp":1761536352116}}', NULL, '2025-10-27 03:39:12', '2025-10-27 03:39:12');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (19, 'ORD17615372307012bkjp7u49', 55, 14, 0, 0, 7, 1761537230703, 'Asia/Shanghai', 'http://localhost:4000/api/task/callback', 1, 0, 3, NULL, '{"success":true,"message":"ok","data":{"userId":55,"orderId":"ORD17615372307012bkjp7u49","taskId":"14","coins":0,"newBalance":325,"totalEarned":325,"completedCount":7,"totalCount":0,"processTime":11,"timestamp":1761537230717}}', NULL, '2025-10-27 03:53:50', '2025-10-27 03:53:50');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (20, 'ORD1761538376357sjuhjtskg', 55, 14, 3, 0, 8, 1761538376360, 'Asia/Shanghai', 'http://localhost:4000/api/task/callback', 1, 0, 3, NULL, '{"success":true,"message":"ok","data":{"userId":55,"orderId":"ORD1761538376357sjuhjtskg","taskId":"14","coins":3,"newBalance":328,"totalEarned":328,"completedCount":8,"totalCount":0,"processTime":11,"timestamp":1761538376383}}', NULL, '2025-10-27 04:12:56', '2025-10-27 04:12:56');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (21, 'ORD17615476530594eyd5mbjq', 55, 13, 5, 0, 1, 1761547653062, 'Asia/Shanghai', 'http://localhost:4000/api/task/callback', 1, 0, 3, NULL, '{"success":true,"message":"ok","data":{"userId":55,"orderId":"ORD17615476530594eyd5mbjq","taskId":"13","coins":5,"newBalance":353,"totalEarned":353,"completedCount":1,"totalCount":0,"processTime":8,"timestamp":1761547653077}}', NULL, '2025-10-27 06:47:33', '2025-10-27 06:47:33');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (22, 'ORD1761547841490sgwrptvpw', 55, 13, 5, 0, 2, 1761547841492, 'Asia/Shanghai', 'http://localhost:4000/api/task/callback', 1, 0, 3, NULL, '{"success":true,"message":"ok","data":{"userId":55,"orderId":"ORD1761547841490sgwrptvpw","taskId":"13","coins":5,"newBalance":358,"totalEarned":358,"completedCount":2,"totalCount":0,"processTime":7,"timestamp":1761547841503}}', NULL, '2025-10-27 06:50:41', '2025-10-27 06:50:41');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (23, 'ORD1761548059618edpgzrmq6', 55, 17, 5, 0, 1, 1761548059620, 'Asia/Shanghai', 'http://localhost:4000/api/task/callback', 1, 0, 3, NULL, '{"success":true,"message":"ok","data":{"userId":55,"orderId":"ORD1761548059618edpgzrmq6","taskId":"17","coins":5,"newBalance":363,"totalEarned":363,"completedCount":1,"totalCount":0,"processTime":9,"timestamp":1761548059633}}', NULL, '2025-10-27 06:54:19', '2025-10-27 06:54:19');
INSERT INTO `reward_callbacks` (`id`, `order_id`, `user_id`, `task_id`, `reward_points`, `task_total_count`, `task_completed_count`, `callback_timestamp`, `timezone`, `callback_url`, `callback_status`, `retry_count`, `max_retry`, `last_callback_time`, `callback_response`, `error_message`, `created_at`, `updated_at`) VALUES (24, 'ORD1761549262644z23xrg5qu', 55, 13, 5, 0, 3, 1761549262649, 'Asia/Shanghai', 'http://localhost:4000/api/task/callback', 1, 0, 3, NULL, '{"success":true,"message":"ok","data":{"userId":55,"orderId":"ORD1761549262644z23xrg5qu","taskId":"13","coins":5,"newBalance":368,"totalEarned":368,"completedCount":3,"totalCount":0,"processTime":17,"timestamp":1761549262677}}', NULL, '2025-10-27 07:14:22', '2025-10-27 07:14:22');
COMMIT;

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
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (1, 1, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (2, 1, 2, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (3, 1, 3, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (4, 1, 4, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (5, 1, 5, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (6, 1, 6, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (7, 1, 7, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (8, 1, 8, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (9, 1, 9, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (10, 1, 10, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (11, 1, 11, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (12, 1, 12, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (13, 1, 13, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (14, 1, 14, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (15, 1, 15, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (16, 1, 16, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (17, 1, 17, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (18, 1, 18, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `role_permissions` (`id`, `role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (19, 1, 19, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
COMMIT;

-- ----------------------------
-- Table structure for roles
-- ----------------------------
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '角色ID',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '角色名称',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '角色编码',
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '角色描述',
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
INSERT INTO `roles` (`id`, `name`, `code`, `description`, `status`, `created_at`, `updated_at`) VALUES (1, '超级管理员', 'admin', '拥有所有权限', 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `roles` (`id`, `name`, `code`, `description`, `status`, `created_at`, `updated_at`) VALUES (2, '普通用户', 'user', '普通用户', 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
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
  `remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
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
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (7, 8, 14, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-18 22:19:13', '2025-10-18 22:19:13');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (8, 8, 13, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-18 22:19:15', '2025-10-18 22:19:15');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (9, 8, 12, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-18 22:19:17', '2025-10-18 22:19:17');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (10, 8, 11, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-18 22:19:20', '2025-10-18 22:19:20');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (11, 8, 10, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-18 22:19:22', '2025-10-18 22:19:22');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (12, 8, 9, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-18 22:19:25', '2025-10-18 22:19:25');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (13, 8, 8, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-18 22:19:27', '2025-10-18 22:19:27');
INSERT INTO `scene_task_relations` (`id`, `scene_id`, `task_id`, `priority`, `weight`, `position`, `display_condition`, `max_display_times`, `status`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (14, 8, 4, 100, 10, 1, NULL, NULL, 1, NULL, NULL, NULL, NULL, '2025-10-18 22:19:30', '2025-10-18 22:19:30');
COMMIT;

-- ----------------------------
-- Table structure for scenes
-- ----------------------------
DROP TABLE IF EXISTS `scenes`;
CREATE TABLE `scenes` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '场景ID',
  `app_id` int unsigned NOT NULL COMMENT '所属应用ID',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '场景编码:app_launch|main_menu|after_level|store|settings|custom',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '场景名称',
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '场景描述',
  `icon` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '场景图标',
  `trigger_condition` json DEFAULT NULL COMMENT '触发条件(如:{"user_level":">=10","vip_level":">=1"})',
  `trigger_frequency` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'always' COMMENT '触发频率:always-每次 once-仅一次 daily-每日一次',
  `display_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'popup' COMMENT '展示类型:popup-弹窗 embedded-嵌入 fullscreen-全屏',
  `auto_close_delay` int DEFAULT NULL COMMENT '自动关闭延迟(秒,NULL表示不自动关闭)',
  `priority` int NOT NULL DEFAULT '0' COMMENT '优先级(数字越大优先级越高)',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态:0-禁用 1-启用',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序',
  `valid_from` datetime DEFAULT NULL COMMENT '生效开始时间',
  `valid_to` datetime DEFAULT NULL COMMENT '生效结束时间',
  `extra_config` json DEFAULT NULL COMMENT '额外配置(JSON格式)',
  `remark` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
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
INSERT INTO `scenes` (`id`, `app_id`, `code`, `name`, `description`, `icon`, `trigger_condition`, `trigger_frequency`, `display_type`, `auto_close_delay`, `priority`, `status`, `sort`, `valid_from`, `valid_to`, `extra_config`, `remark`, `created_at`, `updated_at`) VALUES (8, 3, 'app_b', '任务中心', '', NULL, NULL, 'always', 'popup', NULL, 100, 1, 0, NULL, NULL, NULL, NULL, '2025-10-18 22:18:38', '2025-10-18 22:18:38');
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
-- Table structure for task_callback_records
-- ----------------------------
DROP TABLE IF EXISTS `task_callback_records`;
CREATE TABLE `task_callback_records` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `order_id` varchar(50) NOT NULL COMMENT '订单ID（唯一标识）',
  `user_id` int unsigned NOT NULL COMMENT '用户ID',
  `task_id` int unsigned DEFAULT NULL COMMENT '任务ID',
  `reward_coins` int NOT NULL DEFAULT '0' COMMENT '奖励金币数',
  `total_count` int NOT NULL DEFAULT '0' COMMENT '任务总次数',
  `completed_count` int NOT NULL DEFAULT '0' COMMENT '已完成次数',
  `callback_timestamp` bigint NOT NULL DEFAULT '0' COMMENT '回调时间戳(毫秒)',
  `timezone` varchar(50) NOT NULL DEFAULT 'Asia/Shanghai' COMMENT '时区',
  `status` varchar(20) NOT NULL DEFAULT 'pending' COMMENT '处理状态：pending-待处理 success-成功 failed-失败',
  `error_message` text COMMENT '错误信息',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_id` (`order_id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='任务回调记录表';

-- ----------------------------
-- Table structure for task_milestones
-- ----------------------------
DROP TABLE IF EXISTS `task_milestones`;
CREATE TABLE `task_milestones` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '里程碑ID',
  `task_id` int unsigned NOT NULL COMMENT '任务ID',
  `progress_value` int NOT NULL COMMENT '进度值',
  `reward_points` int NOT NULL DEFAULT '0' COMMENT '奖励积分',
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '描述',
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
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务统计表';

-- ----------------------------
-- Records of task_statistics
-- ----------------------------
BEGIN;
INSERT INTO `task_statistics` (`id`, `task_id`, `date`, `start_count`, `complete_count`, `total_points`, `unique_users`, `created_at`, `updated_at`) VALUES (1, 14, '2025-10-23 16:00:00', 0, 7, 0, 0, '2025-10-24 09:10:27', '2025-10-24 10:57:53');
INSERT INTO `task_statistics` (`id`, `task_id`, `date`, `start_count`, `complete_count`, `total_points`, `unique_users`, `created_at`, `updated_at`) VALUES (2, 10, '2025-10-23 16:00:00', 0, 2, 0, 0, '2025-10-24 09:11:15', '2025-10-24 10:56:59');
INSERT INTO `task_statistics` (`id`, `task_id`, `date`, `start_count`, `complete_count`, `total_points`, `unique_users`, `created_at`, `updated_at`) VALUES (10, 14, '2025-10-26 16:00:00', 0, 11, 3, 0, '2025-10-27 02:34:49', '2025-10-27 04:12:56');
INSERT INTO `task_statistics` (`id`, `task_id`, `date`, `start_count`, `complete_count`, `total_points`, `unique_users`, `created_at`, `updated_at`) VALUES (21, 13, '2025-10-26 16:00:00', 0, 3, 15, 0, '2025-10-27 06:47:33', '2025-10-27 07:14:22');
INSERT INTO `task_statistics` (`id`, `task_id`, `date`, `start_count`, `complete_count`, `total_points`, `unique_users`, `created_at`, `updated_at`) VALUES (23, 17, '2025-10-26 16:00:00', 0, 1, 5, 0, '2025-10-27 06:54:19', '2025-10-27 06:54:19');
COMMIT;

-- ----------------------------
-- Table structure for task_types
-- ----------------------------
DROP TABLE IF EXISTS `task_types`;
CREATE TABLE `task_types` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '任务类型ID',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务类型名称',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务类型编码',
  `icon` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '图标',
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '描述',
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
INSERT INTO `task_types` (`id`, `name`, `code`, `icon`, `description`, `status`, `sort`, `created_at`, `updated_at`) VALUES (1, '福利中心', 'type_1760852066569_r99fu3bc3', NULL, '', 1, 0, '2025-10-18 13:34:26', '2025-10-18 22:00:06');
INSERT INTO `task_types` (`id`, `name`, `code`, `icon`, `description`, `status`, `sort`, `created_at`, `updated_at`) VALUES (2, '新手专属任务', 'type_1760853149751_9d98xjey2', NULL, '', 1, 0, '2025-10-18 13:52:30', '2025-10-18 21:59:34');
INSERT INTO `task_types` (`id`, `name`, `code`, `icon`, `description`, `status`, `sort`, `created_at`, `updated_at`) VALUES (5, '广告任务', 'type_1760853597655_jr1l5j9l0', NULL, '', 1, 0, '2025-10-18 13:59:57', '2025-10-18 21:59:58');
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
  `title` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '任务标题',
  `description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '任务描述',
  `i18n_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci COMMENT '国际化文案 JSON格式',
  `icon` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '任务图标',
  `jump_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '跳转链接',
  `page_duration` int unsigned DEFAULT NULL COMMENT '页面停留时长(秒)，用于验证用户是否完成任务',
  `reward_points` int NOT NULL DEFAULT '0' COMMENT '奖励积分',
  `target_count` int NOT NULL DEFAULT '1' COMMENT '目标完成次数',
  `progress` int NOT NULL DEFAULT '0' COMMENT '任务当前进度',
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
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务表';

-- ----------------------------
-- Records of tasks
-- ----------------------------
BEGIN;
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `progress`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (4, 5, NULL, NULL, '看广告最多可领315奖励币', '完成看广告任务，获取额外100 奖励市', '{}', '', 'http://127.0.0.1:7000/detail.html?taskId=4', 5, 35, 5, 0, 1, 1, 0, 0, 0, '2025-10-14 08:00:00', '2025-11-29 08:00:00', 1, 7, NULL, '2025-10-18 14:05:31', '2025-10-27 00:22:38');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `progress`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (8, 5, NULL, NULL, '访问并阅读你喜欢的内容', '', '{}', '', 'http://127.0.0.1:7000/detail.html?taskId=8', 5, 5, 5, 0, NULL, NULL, 0, 0, 0, '2025-09-30 08:00:00', '2025-11-28 08:00:00', 1, 0, NULL, '2025-10-18 22:15:30', '2025-10-27 00:22:45');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `progress`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (9, 5, NULL, NULL, '今日限时任务奖励', '', '{}', '', 'http://127.0.0.1:7000/detail.html?taskId=9', 5, 3, 5, 0, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-18 22:16:32', '2025-10-27 00:22:47');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `progress`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (10, 5, NULL, NULL, '阅读2篇不同的文章', '', '{}', '', 'http://127.0.0.1:7000/detail.html?taskId=10', 5, 5, 5, 0, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-18 22:16:58', '2025-10-27 00:22:49');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `progress`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (11, 5, NULL, NULL, '阅读3篇不同的文章', '', '{}', '', 'http://127.0.0.1:7000/detail.html?taskId=11', 5, 3, 5, 0, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-18 22:17:16', '2025-10-27 00:22:50');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `progress`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (12, 5, NULL, NULL, '阅读2篇不同的文章', '', '{}', '', 'http://127.0.0.1:7000/detail.html?taskId=12', 5, 3, 5, 0, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-18 22:17:29', '2025-10-27 00:22:52');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `progress`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (13, 5, NULL, NULL, '加载并访问3个页面', '', '{}', '', 'http://127.0.0.1:7000/detail.html?taskId=13', 5, 5, 5, 0, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-18 22:17:46', '2025-10-27 00:22:54');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `progress`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (14, 5, NULL, NULL, '阅读2篇不同的文章', '', '{}', '', 'http://127.0.0.1:7000/detail.html?taskId=14', 5, 3, 8, 0, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-18 22:17:57', '2025-10-27 00:22:57');
INSERT INTO `tasks` (`id`, `task_type_id`, `app_id`, `default_scenes`, `title`, `description`, `i18n_content`, `icon`, `jump_url`, `page_duration`, `reward_points`, `target_count`, `progress`, `daily_limit`, `total_limit`, `is_newbie`, `require_login`, `priority`, `start_time`, `end_time`, `status`, `sort`, `extra_config`, `created_at`, `updated_at`) VALUES (17, 5, NULL, NULL, '内部-广告位代码部署', '', '{"zh_CN":"内部-广告位代码部署","en":"Internal-ad code deployment"}', '', 'http://192.168.6.235:7000/detail.html?taskId=17', 10, 5, 10, 0, NULL, NULL, 0, 0, 0, NULL, NULL, 1, 0, NULL, '2025-10-26 22:05:12', '2025-10-27 00:23:07');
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
  `audit_remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '审核备注',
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
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户积分表';

-- ----------------------------
-- Records of user_points
-- ----------------------------
BEGIN;
INSERT INTO `user_points` (`id`, `user_id`, `total_points`, `available_points`, `frozen_points`, `used_points`, `created_at`, `updated_at`) VALUES (11, 55, 23, 23, 0, 0, '2025-10-24 09:10:27', '2025-10-27 07:14:22');
COMMIT;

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
INSERT INTO `user_roles` (`id`, `user_id`, `role_id`, `created_at`, `updated_at`) VALUES (1, 1, 1, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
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
  `action_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '行为类型:view-查看 click-点击 close-关闭 complete-完成',
  `stay_duration` int DEFAULT NULL COMMENT '停留时长(秒)',
  `task_clicked` int unsigned DEFAULT NULL COMMENT '点击的任务ID',
  `task_completed` int unsigned DEFAULT NULL COMMENT '完成的任务ID',
  `device_info` json DEFAULT NULL COMMENT '设备信息(JSON格式)',
  `ip_address` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'IP地址',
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
  `app_secret` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'app密钥',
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
) ENGINE=InnoDB AUTO_INCREMENT=49 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户任务完成记录表';

-- ----------------------------
-- Records of user_task_records
-- ----------------------------
BEGIN;
INSERT INTO `user_task_records` (`id`, `user_id`, `app_secret`, `task_id`, `progress`, `target_count`, `status`, `reward_points`, `completed_at`, `date`, `extra_data`, `created_at`, `updated_at`) VALUES (45, 55, '804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512', 14, 8, 5, 1, 0, '2025-10-27 04:12:56', '2025-10-23 16:00:00', NULL, '2025-10-24 09:10:27', '2025-10-27 04:12:56');
INSERT INTO `user_task_records` (`id`, `user_id`, `app_secret`, `task_id`, `progress`, `target_count`, `status`, `reward_points`, `completed_at`, `date`, `extra_data`, `created_at`, `updated_at`) VALUES (46, 55, '804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512', 10, 1, 5, 1, 0, '2025-10-24 10:56:59', '2025-10-23 16:00:00', NULL, '2025-10-24 09:11:15', '2025-10-24 10:56:59');
INSERT INTO `user_task_records` (`id`, `user_id`, `app_secret`, `task_id`, `progress`, `target_count`, `status`, `reward_points`, `completed_at`, `date`, `extra_data`, `created_at`, `updated_at`) VALUES (47, 55, NULL, 13, 3, 1, 1, 0, '2025-10-27 07:14:22', '2025-10-26 16:00:00', NULL, '2025-10-27 06:47:33', '2025-10-27 07:14:22');
INSERT INTO `user_task_records` (`id`, `user_id`, `app_secret`, `task_id`, `progress`, `target_count`, `status`, `reward_points`, `completed_at`, `date`, `extra_data`, `created_at`, `updated_at`) VALUES (48, 55, NULL, 17, 1, 1, 1, 0, '2025-10-27 06:54:19', '2025-10-26 16:00:00', NULL, '2025-10-27 06:54:19', '2025-10-27 06:54:19');
COMMIT;

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '邮箱',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '手机号',
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '头像',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态 0-禁用 1-启用',
  `audit_status` tinyint NOT NULL DEFAULT '0' COMMENT '审核状态 0-待审核 1-审核通过 2-审核拒绝',
  `audit_remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '审核备注',
  `audit_time` datetime DEFAULT NULL COMMENT '审核时间',
  `auditor_id` int unsigned DEFAULT NULL COMMENT '审核人ID',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=56 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- ----------------------------
-- Records of users
-- ----------------------------
BEGIN;
INSERT INTO `users` (`id`, `username`, `password`, `email`, `phone`, `avatar`, `status`, `audit_status`, `audit_remark`, `audit_time`, `auditor_id`, `created_at`, `updated_at`) VALUES (1, 'admin1', '$2b$10$4vUpmYciRfqW1z2NcAq59.07hpDtNbNMdzt2V.4RhfT35GFQ/ENz2', 'admin@example.com', NULL, NULL, 1, 1, NULL, NULL, NULL, '2025-10-17 00:31:00', '2025-10-17 00:31:00');
INSERT INTO `users` (`id`, `username`, `password`, `email`, `phone`, `avatar`, `status`, `audit_status`, `audit_remark`, `audit_time`, `auditor_id`, `created_at`, `updated_at`) VALUES (2, 'lzt', '$2b$10$1eBBavYGke.7/GtnbNOygeqUWuJhEg9Qc/72li0Ay8hLaODC9vwm.', NULL, NULL, NULL, 1, 1, NULL, NULL, NULL, '2025-10-17 00:52:23', '2025-10-17 00:52:23');
INSERT INTO `users` (`id`, `username`, `password`, `email`, `phone`, `avatar`, `status`, `audit_status`, `audit_remark`, `audit_time`, `auditor_id`, `created_at`, `updated_at`) VALUES (3, 'admin', '$2b$10$kIGOzfN78.GmTIRfMOLS9.QJLJfIYhkoDgpZ92D1GyjjSJgmEsaKe', NULL, NULL, NULL, 1, 1, NULL, NULL, NULL, '2025-10-17 01:02:01', '2025-10-17 01:02:01');
INSERT INTO `users` (`id`, `username`, `password`, `email`, `phone`, `avatar`, `status`, `audit_status`, `audit_remark`, `audit_time`, `auditor_id`, `created_at`, `updated_at`) VALUES (4, 'testuser', '$2b$10$nNcQ4Hzy5JDr.C6MRAxnXOJRk2q7wO98NKRc0MgWCINTCKyLUJmA.', 'test@example.com', NULL, NULL, 1, 0, NULL, NULL, NULL, '2025-10-18 11:29:18', '2025-10-18 11:29:18');
INSERT INTO `users` (`id`, `username`, `password`, `email`, `phone`, `avatar`, `status`, `audit_status`, `audit_remark`, `audit_time`, `auditor_id`, `created_at`, `updated_at`) VALUES (55, 'user_55', '', NULL, NULL, NULL, 1, 0, NULL, NULL, NULL, '2025-10-24 09:10:27', '2025-10-24 09:10:27');
COMMIT;

SET FOREIGN_KEY_CHECKS = 1;
