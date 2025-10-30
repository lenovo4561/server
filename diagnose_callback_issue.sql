-- ========================================
-- 签名验证失败诊断脚本
-- ========================================
-- 问题：server 调用 film_api 回调接口时签名验证失败
-- 错误：无效的 channel
-- ========================================

SELECT '========== 诊断开始 ==========' AS info;

-- 1. 检查 server 端的 apps 配置
SELECT 
  '【Server 端配置】' AS '检查项',
  app_key AS 'Channel(app_key)',
  LEFT(app_secret, 32) AS 'App Secret (前32位)',
  callback_url AS '回调URL',
  CASE 
    WHEN status = 1 THEN '启用' 
    ELSE '禁用' 
  END AS '状态'
FROM apps 
WHERE app_key = 'CS001';

-- 2. 检查回调URL是否正确
SELECT 
  '【回调URL检查】' AS '检查项',
  callback_url AS '当前配置',
  'http://localhost:8080/api/task/callback' AS '期望值',
  CASE 
    WHEN callback_url = 'http://localhost:8080/api/task/callback' THEN '✅ 正确'
    WHEN callback_url = 'http://localhost:8080/api/client/reward-callback' THEN '❌ 错误（旧路由）'
    ELSE '❌ 错误（未知路由）'
  END AS '检查结果'
FROM apps 
WHERE app_key = 'CS001';

-- 3. 检查密钥是否与 film_api 一致
SELECT 
  '【密钥一致性检查】' AS '检查项',
  app_secret AS 'Server端密钥',
  '804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512' AS 'Film_api端密钥',
  CASE 
    WHEN app_secret = '804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512' THEN '✅ 一致'
    ELSE '❌ 不一致'
  END AS '检查结果'
FROM apps 
WHERE app_key = 'CS001';

-- 4. 检查是否有重复的 app_key
SELECT 
  '【重复检查】' AS '检查项',
  COUNT(*) AS '记录数',
  CASE 
    WHEN COUNT(*) = 1 THEN '✅ 正常（唯一）'
    WHEN COUNT(*) = 0 THEN '❌ 错误（无记录）'
    ELSE '❌ 错误（重复记录）'
  END AS '检查结果'
FROM apps 
WHERE app_key = 'CS001';

-- 5. 列出所有应用配置（用于对比）
SELECT 
  '【所有应用列表】' AS '检查项',
  id,
  app_key,
  app_name,
  LEFT(callback_url, 50) AS 'callback_url_preview',
  status
FROM apps;

SELECT '========== 诊断结束 ==========' AS info;

-- ========================================
-- 修复建议
-- ========================================
/*
如果回调URL不正确，执行以下SQL修复：

UPDATE `apps` 
SET `callback_url` = 'http://localhost:8080/api/task/callback',
    `updated_at` = NOW()
WHERE `app_key` = 'CS001';

修复后重新运行诊断脚本验证。
*/

-- ========================================
-- Film_api 端配置参考
-- ========================================
/*
film_api/config/app-config.js:
{
  apps: {
    CS001: "804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512"
  }
}

film_api/routes/index.js:
router.post("/api/task/callback", ...)

期望配置：
- Channel: CS001
- Secret: 804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512
- Callback URL: http://localhost:8080/api/task/callback
*/
