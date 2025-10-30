-- 添加小时字段到 ad_revenue 表
ALTER TABLE ad_revenue 
ADD COLUMN hour TINYINT UNSIGNED NULL COMMENT '小时 (0-23)' AFTER ecpm;

-- 添加索引以提高按小时查询的性能
CREATE INDEX idx_hour ON ad_revenue(hour);

-- 修改唯一索引，包含小时字段以支持同一天不同小时的数据
ALTER TABLE ad_revenue 
DROP INDEX unique_record;

ALTER TABLE ad_revenue 
ADD UNIQUE KEY unique_record (date, site_name, country_code, ad_unit_id_1, ad_unit_id_2, hour);
