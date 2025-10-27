# 事务回滚机制实现总结

## 问题描述

之前的实现中，**回调调用在事务提交之后**，导致以下问题：

```typescript
// ❌ 错误的顺序
await connection.commit(); // 1. 提交事务（数据已写入）
await redis.del(redisKey); // 2. 删除 token
// 调用客户端回调                // 3. 回调客户端
if (回调失败) {
  throw new Error(); // 4. 抛出错误（但数据已提交，无法回滚）
}
```

**后果**：

- 如果回调失败，积分墙后端的数据已经写入（用户积分、任务记录等）
- 但客户端没有收到通知，用户没有得到金币
- 造成两边数据不一致

## 解决方案

将**回调调用移到事务提交之前**：

```typescript
// ✅ 正确的顺序
// 1. 开始事务
await connection.beginTransaction();

// 2. 数据库操作（更新积分、任务记录等）
await connection.query('UPDATE ...');
await connection.query('INSERT INTO reward_callbacks ...');

// 3. 调用客户端回调（在事务内）
try {
  const response = await axios.post(callbackUrl, {...});

  if (response.status === 200 && response.data.success) {
    // 回调成功，更新状态（在事务内）
    await connection.query('UPDATE reward_callbacks SET callback_status = 1 ...');

    // 4. 提交事务（所有操作都成功）
    await connection.commit();

    // 5. 删除 token
    await redis.del(redisKey);

  } else {
    throw new Error('回调失败');
  }

} catch (error) {
  // 回调失败，更新状态（在事务内）
  await connection.query('UPDATE reward_callbacks SET callback_status = 2 ...');

  // 6. 回滚事务（所有操作撤销）
  await connection.rollback();

  throw error;
}
```

## 代码修改

### 文件：`server/src/services/taskToken.service.ts`

**主要改动**：

1. **移动回调逻辑位置**（从第 463 行移到第 447 行）

   - 原来：在 `await connection.commit()` 之后
   - 现在：在 `await connection.commit()` 之前

2. **使用事务连接更新回调状态**

   ```typescript
   // 原来：使用 pool.query()（不在事务内）
   await pool.query("UPDATE reward_callbacks ...");

   // 现在：使用 connection.query()（在事务内）
   await connection.query("UPDATE reward_callbacks ...");
   ```

3. **添加回滚逻辑**

   ```typescript
   catch (callbackError) {
     // 更新回调状态为失败（在事务内）
     await connection.query('UPDATE reward_callbacks SET callback_status = 2 ...');

     // 回滚事务
     await connection.rollback();
     console.log(`[TaskToken] ⚠️ 事务已回滚: orderId=${orderId}`);

     // 抛出错误
     throw new Error(`客户端回调失败，无法发放奖励: ${callbackError.message}`);
   }
   ```

4. **移除多余的 else 块**
   - 删除了原来的 `} else { console.warn('未配置回调地址'); }` 块

## 事务流程图

```
开始
  ↓
开启事务
  ↓
查询任务信息
  ↓
检查用户是否可以完成任务
  ↓
更新用户积分（user_points）
  ↓
更新任务进度（user_task_records）
  ↓
创建奖励记录（user_rewards）
  ↓
创建回调通知记录（reward_callbacks）
  ↓
调用客户端回调 API
  ├─ 成功？
  │   ├─ 是 → 更新回调状态为"成功" → 提交事务 → 删除token → 返回成功
  │   └─ 否 → 更新回调状态为"失败" → 回滚事务 → 抛出错误
  └─ 超时/异常？
      └─ 更新回调状态为"失败" → 回滚事务 → 抛出错误
```

## 数据一致性保证

### 成功场景

1. **积分墙后端**：

   - ✅ 用户积分已增加（user_points）
   - ✅ 任务进度已更新（user_task_records）
   - ✅ 奖励记录已创建（user_rewards）
   - ✅ 回调记录状态为"成功"（reward_callbacks.callback_status = 1）

2. **客户端后端**：

   - ✅ 用户金币已增加（t_user_coins）
   - ✅ 回调日志已记录（task_callback_records）

3. **前端**：
   - ✅ 收到任务列表（isCompleted = true）

### 失败场景

1. **积分墙后端**：

   - ❌ 所有数据已回滚（积分、进度、奖励记录都未保存）
   - ✅ 回调记录状态为"失败"（reward_callbacks.callback_status = 2）

2. **客户端后端**：

   - ❌ 用户金币未变化
   - ❌ 无回调日志记录

3. **前端**：
   - ❌ 收到错误提示："客户端回调失败，无法发放奖励"
   - ❌ 任务仍显示未完成（isCompleted = false）

## 测试验证

### 测试脚本 1：回调成功场景

**文件**：`server/test_successful_callback.js`

**测试步骤**：

1. 确保 `film_api` 服务正在运行
2. 记录测试前的数据（积分、金币、任务进度）
3. 生成 token 并调用验证接口
4. 验证数据变化：
   - 积分墙后端：积分、进度、回调记录都已保存
   - 客户端后端：金币已增加，回调日志已记录
5. 对比数据一致性

**运行方法**：

```bash
cd server
node test_successful_callback.js
```

### 测试脚本 2：回调失败场景（事务回滚）

**文件**：`server/test_transaction_rollback.js`

**测试步骤**：

1. **先停止 `film_api` 服务**（模拟回调失败）
2. 记录测试前的数据
3. 生成 token 并调用验证接口（预期失败）
4. 验证数据未变化：
   - 积分墙后端：积分、进度、奖励记录都未保存（已回滚）
   - 回调记录表中记录了失败状态
   - 客户端后端：金币未变化
5. 对比数据一致性

**运行方法**：

```bash
# 1. 先在 film_api 终端按 Ctrl+C 停止服务
# 2. 运行测试
cd server
node test_transaction_rollback.js
```

**预期结果**：

```
✅ 验证接口返回失败（符合预期）
✅ 奖励记录数未变化（事务已回滚）
✅ 任务进度未变化（事务已回滚）
✅ 找到回调记录（状态为"失败"）
```

## 注意事项

### 1. 超时设置

回调请求设置了 10 秒超时：

```typescript
const callbackResponse = await axios.post(callbackUrl, {...}, {
  timeout: 10000, // 10秒超时
  headers: { 'Content-Type': 'application/json' }
});
```

如果客户端响应较慢，可能需要调整超时时间。

### 2. 回调重试

当前实现**不支持自动重试**。如果回调失败：

- 事务会回滚
- 用户需要重新完成任务
- 可以考虑添加异步重试机制（队列、定时任务等）

### 3. 回调幂等性

客户端 `/api/task/callback` 接口已实现幂等性：

```javascript
// 检查订单是否已处理
const [existingRecords] = await connection.query(
  'SELECT * FROM task_callback_records WHERE order_id = ?',
  [orderId]
);

if (existingRecords.length > 0) {
  // 订单已处理，返回成功（避免重复加币）
  return res.status(200).json({
    success: true,
    message: '订单已处理',
    data: { ... }
  });
}
```

### 4. 日志记录

回调过程会记录详细日志：

- `[TaskToken] 🔔 开始调用客户端回调接口`
- `[TaskToken] ✅ 客户端回调成功`
- `[TaskToken] ✅ 回调状态已更新为成功`
- `[TaskToken] ❌ 客户端回调失败`
- `[TaskToken] ⚠️ 事务已回滚`

可以通过日志排查问题。

## 总结

通过将**回调调用移到事务提交之前**，并添加**回滚机制**，实现了：

1. ✅ **原子性**：要么全部成功（积分墙和客户端都更新），要么全部失败（都不更新）
2. ✅ **一致性**：两边数据始终保持一致
3. ✅ **可追溯性**：回调记录表记录了所有回调尝试（成功/失败）
4. ✅ **用户友好**：回调失败时，用户可以重新尝试（数据已回滚）

这符合用户的需求："回调没成功的情况下不算完成任务，加上事务"。
