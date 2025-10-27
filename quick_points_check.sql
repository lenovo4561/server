-- 检查积分数据

-- 1. 总记录数
SELECT COUNT(*) as total_records FROM points_log;

-- 2. 按change_type统计
SELECT change_type, COUNT(*) as count, SUM(change_amount) as total_amount
FROM points_log
GROUP BY change_type;

-- 3. 最近30天的earn类型数据
SELECT 
    DATE(created_at) as date,
    COUNT(*) as count,
    SUM(change_amount) as total_points
FROM points_log
WHERE change_type = 'earn'
    AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY DATE(created_at)
ORDER BY date DESC;

-- 4. 最近10条记录
SELECT id, user_id, change_type, change_amount, created_at
FROM points_log
ORDER BY created_at DESC
LIMIT 10;
