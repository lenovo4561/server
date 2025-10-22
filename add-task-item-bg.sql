-- 添加任务条目背景色字段
ALTER TABLE offerwall_configs 
ADD COLUMN task_item_bg VARCHAR(20) DEFAULT '#16213e' COMMENT '任务条目背景色(广告背景)' 
AFTER ad_inner_bg_color;
