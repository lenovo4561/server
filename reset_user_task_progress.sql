-- 重置用户ID=55的任务进度
-- 这会将用户的所有任务进度清零

-- 查看当前进度
SELECT 
    utr.id,
    utr.user_id,
    utr.task_id,
    t.title as task_title,
    utr.progress,
    utr.completed_at
FROM user_task_records utr
LEFT JOIN tasks t ON utr.task_id = t.id
WHERE utr.user_id = 55
ORDER BY utr.task_id;

-- 清空用户ID=55的所有任务记录（如果要完全重置）
-- DELETE FROM user_task_records WHERE user_id = 55;

-- 或者只重置特定任务（任务ID=14）的进度为0
UPDATE user_task_records 
SET progress = 0, 
    completed_at = NULL,
    updated_at = NOW()
WHERE user_id = 55 AND task_id = 14;

-- 再次查看进度（验证是否重置成功）
SELECT 
    utr.id,
    utr.user_id,
    utr.task_id,
    t.title as task_title,
    utr.progress,
    utr.completed_at
FROM user_task_records utr
LEFT JOIN tasks t ON utr.task_id = t.id
WHERE utr.user_id = 55
ORDER BY utr.task_id;
