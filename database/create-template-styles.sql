-- 创建积分墙模版样式配置表
DROP TABLE IF EXISTS `offerwall_template_styles`;

CREATE TABLE `offerwall_template_styles` (
  `id` INT(11) UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '样式配置ID',
  `template_id` INT(11) UNSIGNED DEFAULT NULL COMMENT '关联的积分墙模版ID（offerwall_templates表）',
  `channel` VARCHAR(50) NOT NULL COMMENT '渠道标识',
  `template_name` VARCHAR(100) DEFAULT NULL COMMENT '模版名称',
  
  -- 广告任务板块样式配置
  `section_title` VARCHAR(100) DEFAULT '广告任务' COMMENT '板块标题',
  `section_subtitle` VARCHAR(200) DEFAULT '每天获取大量奖励币' COMMENT '板块副标题',
  `section_background_color` VARCHAR(50) DEFAULT '#2a1a1f' COMMENT '板块背景色',
  `section_border_color` VARCHAR(50) DEFAULT '#dd2727' COMMENT '板块边框颜色',
  `section_border_width` VARCHAR(20) DEFAULT '2px' COMMENT '边框宽度',
  `section_border_radius` VARCHAR(20) DEFAULT '12px' COMMENT '圆角大小',
  
  -- 任务卡片样式
  `task_card_background` VARCHAR(100) DEFAULT 'rgba(42, 26, 31, 0.8)' COMMENT '任务卡片背景色',
  `task_card_border_radius` VARCHAR(20) DEFAULT '8px' COMMENT '卡片圆角',
  `task_card_padding` VARCHAR(50) DEFAULT '12px' COMMENT '卡片内边距',
  `task_card_margin` VARCHAR(50) DEFAULT '0 0 10px 0' COMMENT '卡片外边距',
  
  -- 任务标题样式
  `task_title_color` VARCHAR(50) DEFAULT '#ffffff' COMMENT '任务标题颜色',
  `task_title_font_size` VARCHAR(20) DEFAULT '14px' COMMENT '标题字体大小',
  `task_title_font_weight` VARCHAR(20) DEFAULT 'normal' COMMENT '标题字体粗细',
  
  -- 奖励样式
  `reward_color` VARCHAR(50) DEFAULT '#ffb400' COMMENT '奖励金币颜色',
  `reward_font_size` VARCHAR(20) DEFAULT '14px' COMMENT '奖励字体大小',
  `reward_icon` VARCHAR(50) DEFAULT '🪙' COMMENT '奖励图标',
  
  -- 按钮样式
  `button_background` VARCHAR(100) DEFAULT 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' COMMENT '按钮背景色（支持渐变）',
  `button_text_color` VARCHAR(50) DEFAULT '#ffffff' COMMENT '按钮文字颜色',
  `button_border_radius` VARCHAR(20) DEFAULT '20px' COMMENT '按钮圆角',
  `button_padding` VARCHAR(50) DEFAULT '8px 20px' COMMENT '按钮内边距',
  `button_text` VARCHAR(50) DEFAULT '去完成' COMMENT '按钮文字',
  `button_completed_text` VARCHAR(50) DEFAULT '已完成' COMMENT '已完成按钮文字',
  `button_completed_background` VARCHAR(100) DEFAULT '#666666' COMMENT '已完成按钮背景色',
  
  -- 进度条样式（如看视频任务）
  `progress_bar_height` VARCHAR(20) DEFAULT '4px' COMMENT '进度条高度',
  `progress_bar_background` VARCHAR(50) DEFAULT 'rgba(255,255,255,0.1)' COMMENT '进度条背景色',
  `progress_bar_fill_color` VARCHAR(100) DEFAULT 'linear-gradient(90deg, #f093fb 0%, #f5576c 100%)' COMMENT '进度条填充色',
  `progress_bar_border_radius` VARCHAR(20) DEFAULT '2px' COMMENT '进度条圆角',
  
  -- 图标样式
  `task_icon_size` VARCHAR(20) DEFAULT '40px' COMMENT '任务图标大小',
  `task_icon_border_radius` VARCHAR(20) DEFAULT '8px' COMMENT '图标圆角',
  
  -- 其他样式
  `text_secondary_color` VARCHAR(50) DEFAULT '#999999' COMMENT '次要文字颜色',
  `divider_color` VARCHAR(50) DEFAULT 'rgba(255,255,255,0.1)' COMMENT '分割线颜色',
  
  `status` TINYINT(1) DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_template_id` (`template_id`),
  KEY `idx_channel` (`channel`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分墙模版样式配置表';

-- 插入默认样式配置
INSERT INTO `offerwall_template_styles` (
  `channel`,
  `template_name`,
  `section_title`,
  `section_subtitle`,
  `section_background_color`,
  `section_border_color`,
  `section_border_width`,
  `section_border_radius`,
  `button_background`,
  `button_text_color`,
  `button_text`
) VALUES (
  'default',
  '默认广告任务样式',
  '广告任务',
  '每天获取大量奖励币',
  '#2a1a1f',
  '#dd2727',
  '2px',
  '12px',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  '#ffffff',
  '去完成'
);

-- 查看插入结果
SELECT * FROM offerwall_template_styles;
