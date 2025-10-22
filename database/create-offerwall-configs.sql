-- 创建积分墙配置表
CREATE TABLE IF NOT EXISTS `offerwall_configs` (
  `id` INT(11) UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '配置ID',
  `channel` VARCHAR(50) NOT NULL COMMENT '渠道标识',
  `config_type` VARCHAR(50) NOT NULL COMMENT '配置类型：theme(主题), banner(横幅), signin(签到), task_section(任务板块), button(按钮), empty_state(空状态), text(文案), basic(基础)',
  `config_key` VARCHAR(100) NOT NULL COMMENT '配置键名',
  `config_value` TEXT COMMENT '配置值（JSON格式）',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '配置描述',
  `sort` INT(11) DEFAULT 0 COMMENT '排序',
  `status` TINYINT(1) DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_channel_type_key` (`channel`, `config_type`, `config_key`),
  KEY `idx_channel` (`channel`),
  KEY `idx_config_type` (`config_type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分墙配置表';

-- 插入默认配置数据（default渠道）
-- 基础配置
INSERT INTO `offerwall_configs` (`channel`, `config_type`, `config_key`, `config_value`, `description`, `sort`) VALUES
('default', 'basic', 'appName', '"任务中心"', '应用名称', 1),
('default', 'basic', 'logo', '""', 'Logo图片地址', 2);

-- 主题配置
INSERT INTO `offerwall_configs` (`channel`, `config_type`, `config_key`, `config_value`, `description`, `sort`) VALUES
('default', 'theme', 'primaryColor', '"#667eea"', '主色调', 1),
('default', 'theme', 'secondaryColor', '"#764ba2"', '次要色调', 2),
('default', 'theme', 'backgroundColor', '"#1a1a2e"', '背景色', 3),
('default', 'theme', 'cardBackground', '"#16213e"', '卡片背景色', 4),
('default', 'theme', 'textColor', '"#ffffff"', '文字颜色', 5),
('default', 'theme', 'accentColor', '"#dd2727"', '强调色', 6),
('default', 'theme', 'successColor', '"#67C23A"', '成功色', 7),
('default', 'theme', 'warningColor', '"#E6A23C"', '警告色', 8),
('default', 'theme', 'dangerColor', '"#F56C6C"', '危险色', 9),
('default', 'theme', 'infoColor', '"#909399"', '信息色', 10);

-- 横幅配置
INSERT INTO `offerwall_configs` (`channel`, `config_type`, `config_key`, `config_value`, `description`, `sort`) VALUES
('default', 'banner', 'show', 'true', '是否显示横幅', 1),
('default', 'banner', 'title', '"完成任务赚金币"', '横幅标题', 2),
('default', 'banner', 'subtitle', '"每日签到，轻松赚取奖励"', '横幅副标题', 3),
('default', 'banner', 'backgroundColor', '"linear-gradient(135deg, #667eea 0%, #764ba2 100%)"', '横幅背景色', 4),
('default', 'banner', 'image', '""', '横幅背景图片', 5);

-- 签到配置
INSERT INTO `offerwall_configs` (`channel`, `config_type`, `config_key`, `config_value`, `description`, `sort`) VALUES
('default', 'signin', 'title', '"签到领奖励"', '签到板块标题', 1),
('default', 'signin', 'icon', '"🎁"', '签到图标', 2),
('default', 'signin', 'buttonText', '"签到 + 20 奖励币"', '签到按钮文字', 3),
('default', 'signin', 'buttonColor', '"linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"', '签到按钮颜色', 4),
('default', 'signin', 'rewards', '[{"day":1,"coins":20},{"day":2,"coins":20},{"day":3,"coins":30},{"day":4,"coins":40},{"day":5,"coins":50},{"day":6,"coins":60},{"day":7,"coins":100}]', '签到奖励配置', 5);

-- 福利中心任务板块配置
INSERT INTO `offerwall_configs` (`channel`, `config_type`, `config_key`, `config_value`, `description`, `sort`) VALUES
('default', 'task_section', 'welfare_title', '"🎁 福利中心"', '福利中心标题', 1),
('default', 'task_section', 'welfare_subtitle', '"完成任务领取丰厚奖励"', '福利中心副标题', 2),
('default', 'task_section', 'welfare_icon', '"🎁"', '福利中心图标', 3),
('default', 'task_section', 'welfare_backgroundColor', '"#16213e"', '福利中心背景色', 4),
('default', 'task_section', 'welfare_show', 'true', '是否显示福利中心', 5);

-- 新手任务板块配置
INSERT INTO `offerwall_configs` (`channel`, `config_type`, `config_key`, `config_value`, `description`, `sort`) VALUES
('default', 'task_section', 'newbie_title', '"⭐ 新手专属任务"', '新手任务标题', 11),
('default', 'task_section', 'newbie_subtitle', '"仅有一次机会"', '新手任务副标题', 12),
('default', 'task_section', 'newbie_icon', '"⭐"', '新手任务图标', 13),
('default', 'task_section', 'newbie_backgroundColor', '"#16213e"', '新手任务背景色', 14),
('default', 'task_section', 'newbie_show', 'true', '是否显示新手任务', 15);

-- 广告任务板块配置
INSERT INTO `offerwall_configs` (`channel`, `config_type`, `config_key`, `config_value`, `description`, `sort`) VALUES
('default', 'task_section', 'ad_title', '"📺 广告任务"', '广告任务标题', 21),
('default', 'task_section', 'ad_subtitle', '"每天获取大量奖励币"', '广告任务副标题', 22),
('default', 'task_section', 'ad_icon', '"📺"', '广告任务图标', 23),
('default', 'task_section', 'ad_backgroundColor', '"#16213e"', '广告任务背景色', 24),
('default', 'task_section', 'ad_show', 'true', '是否显示广告任务', 25);

-- 按钮配置
INSERT INTO `offerwall_configs` (`channel`, `config_type`, `config_key`, `config_value`, `description`, `sort`) VALUES
('default', 'button', 'primary_backgroundColor', '"#dd2727"', '主按钮背景色', 1),
('default', 'button', 'primary_textColor', '"#ffffff"', '主按钮文字颜色', 2),
('default', 'button', 'primary_borderRadius', '"0.4rem"', '主按钮圆角', 3),
('default', 'button', 'secondary_backgroundColor', '"#666"', '次要按钮背景色', 4),
('default', 'button', 'secondary_textColor', '"#ccc"', '次要按钮文字颜色', 5),
('default', 'button', 'secondary_borderRadius', '"0.4rem"', '次要按钮圆角', 6);

-- 空状态配置
INSERT INTO `offerwall_configs` (`channel`, `config_type`, `config_key`, `config_value`, `description`, `sort`) VALUES
('default', 'empty_state', 'icon', '"📭"', '空状态图标', 1),
('default', 'empty_state', 'text', '"暂无任务"', '空状态提示文字', 2),
('default', 'empty_state', 'textColor', '"#999"', '空状态文字颜色', 3);

-- 文案配置
INSERT INTO `offerwall_configs` (`channel`, `config_type`, `config_key`, `config_value`, `description`, `sort`) VALUES
('default', 'text', 'coinBalance', '"你的金币"', '金币余额文案', 1),
('default', 'text', 'signIn', '"签到领奖励"', '签到文案', 2),
('default', 'text', 'goComplete', '"去完成"', '去完成按钮文案', 3),
('default', 'text', 'completed', '"已完成"', '已完成文案', 4),
('default', 'text', 'taskCenter', '"任务中心"', '任务中心标题', 5),
('default', 'text', 'loading', '"加载中..."', '加载中文案', 6),
('default', 'text', 'loadFailed', '"加载失败"', '加载失败文案', 7);

-- 查看插入结果
SELECT * FROM offerwall_configs ORDER BY config_type, sort;
