-- 添加国家字段到 analytics_page_views 表
ALTER TABLE `analytics_page_views` 
ADD COLUMN `country` VARCHAR(100) DEFAULT NULL COMMENT '国家' AFTER `ip_address`,
ADD COLUMN `country_code` VARCHAR(10) DEFAULT NULL COMMENT '国家代码(ISO 3166-1 alpha-2)' AFTER `country`;

-- 添加索引以优化查询
ALTER TABLE `analytics_page_views` 
ADD INDEX `idx_country` (`country`),
ADD INDEX `idx_country_code` (`country_code`);
