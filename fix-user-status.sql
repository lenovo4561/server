-- 用户认证失败问题诊断和修复脚本

-- 1. 检查用户ID为3的状态
SELECT 
    id,
    username,
    email,
    status,
    audit_status,
    created_at
FROM users 
WHERE id = 3;

-- 2. 检查所有用户的状态
SELECT 
    id,
    username,
    email,
    status AS '状态(需要为1)',
    audit_status AS '审核状态',
    CASE 
        WHEN status = 1 THEN '✅ 正常'
        WHEN status = 0 THEN '❌ 禁用'
        ELSE '❓ 未知'
    END AS '状态说明'
FROM users 
ORDER BY id;

-- 3. 如果用户状态不是1,执行以下SQL修复
-- UPDATE users SET status = 1 WHERE id = 3;

-- 4. 验证修复结果
-- SELECT id, username, status FROM users WHERE id = 3;
