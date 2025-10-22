# 🔍 POST /api/tasks/types 返回 401 认证失败 - 问题诊断

## 问题描述

用户ID为3的账户登录后，调用 `POST /api/tasks/types` 创建任务类型时返回 **401 未授权**。

从后端日志可以看到:
```
Executing: SELECT ... FROM `users` WHERE `User`.`id` = 3;
--> POST /api/tasks/types 401 7ms 62b
```

说明:
- ✅ 用户查询成功
- ❌ 但认证失败,返回 401

## 问题根源

根据认证中间件代码 (`src/middleware/auth.middleware.ts` line 28):

```typescript
if (!user || user.status !== 1) {
  return res.status(401).json({
    code: 401,
    message: '用户不存在或已被禁用',  // 62字节的响应
    data: null
  });
}
```

**问题原因: 用户的 `status` 字段不是 1**

## 验证方法

### 方法 1: 直接查询数据库

```sql
SELECT id, username, email, status, audit_status 
FROM users 
WHERE id = 3;
```

**预期结果:**
- `status` 应该为 **1** (表示启用)
- `audit_status` 应该为 **approved** 或类似的已审核状态

**如果 `status` 不是 1,说明:**
- `status = 0` - 用户被禁用
- `status = 2` - 用户被锁定
- `status = null` - 状态未设置

### 方法 2: 使用已准备的诊断脚本

```powershell
cd d:\Desktop\jifen\server
mysql -uroot -p13249709366 jifen < fix-user-status.sql
```

## 解决方案

### 方案 1: 更新用户状态为启用

```sql
UPDATE users SET status = 1 WHERE id = 3;
```

### 方案 2: 更新所有需要的用户

```sql
-- 启用所有禁用的用户
UPDATE users SET status = 1 WHERE status != 1;
```

### 方案 3: 检查审核状态

如果系统有用户审核机制,可能还需要更新审核状态:

```sql
UPDATE users 
SET status = 1, 
    audit_status = 'approved',
    audit_time = NOW()
WHERE id = 3;
```

## 验证修复

### 1. 数据库验证

```sql
SELECT id, username, status FROM users WHERE id = 3;
```

应该看到 `status = 1`

### 2. 重新测试API

1. **刷新浏览器** (或清除Token重新登录)
2. 尝试创建任务类型
3. 应该成功,返回 200

### 3. 查看后端日志

成功的日志应该类似:
```
Executing: SELECT ... FROM `users` WHERE `User`.`id` = 3;
Executing: INSERT INTO `task_types` ...
--> POST /api/tasks/types 200 xx ms
```

## 用户状态说明

| status 值 | 含义 | 能否登录 | 能否调用API |
|-----------|------|----------|------------|
| 1 | 启用 | ✅ | ✅ |
| 0 | 禁用 | ❌ | ❌ |
| 2 | 锁定 | ❌ | ❌ |

## 常见问题

### Q1: 为什么能登录但不能调用API?

A: 登录时可能检查的是其他字段(如 `audit_status`),但 API 调用时严格检查 `status = 1`。

### Q2: 修改后还是401怎么办?

A: 需要重新登录获取新的Token,因为Token中可能缓存了用户状态信息。

### Q3: 如何防止用户被禁用?

A: 
1. 检查用户管理界面,确保没有误操作禁用用户
2. 检查审核流程,确保用户审核通过后 `status` 设置为 1
3. 检查数据库触发器或脚本,是否有自动禁用逻辑

## 快速修复命令

```sql
-- 1. 诊断问题
SELECT id, username, status FROM users WHERE id = 3;

-- 2. 修复状态
UPDATE users SET status = 1 WHERE id = 3;

-- 3. 验证修复
SELECT id, username, status FROM users WHERE id = 3;
```

## 相关文件

- 认证中间件: `server/src/middleware/auth.middleware.ts`
- 诊断脚本: `server/fix-user-status.sql`
- 用户模型: `server/src/models/user.model.ts`

---

**总结:** 
用户 ID=3 的 `status` 字段不是 1,导致认证失败。执行 `UPDATE users SET status = 1 WHERE id = 3;` 即可解决。
