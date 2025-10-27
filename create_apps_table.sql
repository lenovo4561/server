-- 创建应用配置表
CREATE TABLE IF NOT EXISTS `apps` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
  `app_key` VARCHAR(50) NOT NULL UNIQUE COMMENT '应用标识（channel）',
  `app_secret` VARCHAR(100) NOT NULL COMMENT '应用密钥',
  `app_name` VARCHAR(100) NOT NULL COMMENT '应用名称',
  `callback_url` VARCHAR(255) DEFAULT NULL COMMENT '回调地址',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_app_key` (`app_key`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='应用配置表';

-- 插入测试应用数据
INSERT INTO `apps` (`app_key`, `app_secret`, `app_name`, `callback_url`, `status`) 
VALUES (
  'CS001', 
  '804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512', 
  '测试产品',
  'http://localhost:8080/api/client/reward-callback',
  1
) ON DUPLICATE KEY UPDATE 
  app_secret = VALUES(app_secret),
  app_name = VALUES(app_name),
  callback_url = VALUES(callback_url),
  updated_at = NOW();

-- 查看表结构和数据
DESCRIBE `apps`;
SELECT * FROM `apps`;
