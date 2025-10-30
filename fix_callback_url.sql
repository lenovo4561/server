-- 修复回调URL配置
-- 问题：server 配置的回调地址与 film_api 实际路由不匹配
-- 解决：更新 apps 表中的 callback_url 为正确的地址

-- 更新回调URL（从 /api/client/reward-callback 改为 /api/task/callback）
UPDATE `apps` 
SET `callback_url` = 'http://localhost:8080/api/task/callback',
    `updated_at` = NOW()
WHERE `app_key` = 'CS001';

-- 验证更新结果
SELECT 
  id,
  app_key AS '应用标识',
  app_secret AS '应用密钥',
  app_name AS '应用名称',
  callback_url AS '回调地址',
  status AS '状态',
  updated_at AS '更新时间'
FROM `apps`
WHERE `app_key` = 'CS001';

-- 验证完整配置
SELECT '=== 当前应用配置 ===' AS info;
SELECT * FROM `apps` WHERE `app_key` = 'CS001'\G
