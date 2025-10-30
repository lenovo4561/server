-- 检查 server 数据库中的 apps 配置
USE jifen;

SELECT 
  '=== Server 端 apps 表配置 ===' AS info;

SELECT 
  app_key AS 'App Key',
  LEFT(app_secret, 32) AS 'App Secret (前32位)',
  app_name AS 'App Name',
  callback_url AS 'Callback URL',
  status AS 'Status'
FROM apps;

SELECT 
  '=== Film_api 端应该配置 ===' AS info;

SELECT 
  CONCAT('apps: { ', app_key, ': "', app_secret, '" }') AS 'app-config.js 配置'
FROM apps
WHERE status = 1;
