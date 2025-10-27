# 任务完成奖励回调机制说明

## 概述

本系统实现了一个完整的任务完成奖励回调机制。当用户完成任务后，服务端会将奖励信息记录到 `reward_callbacks` 表中，客户端可以根据返回的数据自行给用户发放奖励。

---

## 数据表结构

### `reward_callbacks` 表

用于记录任务完成后的奖励通知信息。

```sql
CREATE TABLE `reward_callbacks` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
  `order_id` VARCHAR(50) NOT NULL COMMENT '订单ID（唯一标识）',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `task_id` INT UNSIGNED NOT NULL COMMENT '任务ID',
  `reward_points` INT NOT NULL DEFAULT 0 COMMENT '奖励积分',
  `callback_url` VARCHAR(255) DEFAULT NULL COMMENT '回调地址',
  `callback_status` TINYINT NOT NULL DEFAULT 0 COMMENT '回调状态：0-待通知 1-成功 2-失败',
  `retry_count` INT NOT NULL DEFAULT 0 COMMENT '重试次数',
  `max_retry` INT NOT NULL DEFAULT 3 COMMENT '最大重试次数',
  `last_callback_time` DATETIME DEFAULT NULL COMMENT '最后一次回调时间',
  `callback_response` TEXT COMMENT '回调响应内容',
  `error_message` TEXT COMMENT '错误信息',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_task_id` (`task_id`),
  INDEX `idx_callback_status` (`callback_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='奖励回调通知表';
```

**字段说明：**

- `order_id`: 订单 ID，唯一标识本次任务完成奖励
- `user_id`: 用户 ID，来自客户端请求参数
- `task_id`: 任务 ID
- `reward_points`: 奖励积分数量
- `callback_status`: 回调状态（0-待通知，1-成功，2-失败）
- `callback_url`: 可选的回调 URL，如果客户端提供了回调地址，服务端会主动推送

---

## 完整流程

### 1. 用户点击任务

**前端（film）→ 服务端（server）**

```javascript
// 用户点击任务时，调用生成token接口
const res = await generateTaskToken(task.id);
// 自动携带: userId, channel, time, sign
```

**接口：** `POST /api/offerwall/tasks/generate-token`

**请求参数：**

```json
{
  "taskId": 1,
  "userId": "55", // 自动添加（来自localStorage）
  "channel": "CS001", // 自动添加
  "time": 1698123456789, // 自动添加
  "sign": "abc123..." // 自动计算
}
```

**返回数据：**

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "token": "a1b2c3d4e5f6...",
    "taskId": 1,
    "expiresIn": 300 // 5分钟有效期
  }
}
```

---

### 2. 跳转到 H5 任务页面

```javascript
// 保存token到localStorage
localStorage.setItem("currentTaskToken", token);
localStorage.setItem("currentTaskId", task.id);

// 跳转到H5任务页面
window.location.href = task.jumpUrl;
```

---

### 3. 用户返回 APP，验证任务完成

**前端（film）→ 服务端（server）**

```javascript
// 页面可见性监听，用户返回时自动验证
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    const token = localStorage.getItem("currentTaskToken");
    if (token) {
      verifyTaskComplete(token);
    }
  }
});
```

**接口：** `POST /api/offerwall/tasks/verify-complete`

**请求参数：**

```json
{
  "token": "a1b2c3d4e5f6...",
  "userId": "55", // 自动添加
  "channel": "CS001", // 自动添加
  "time": 1698123456789, // 自动添加
  "sign": "xyz789..." // 自动计算
}
```

**服务端处理逻辑：**

1. **从 token 中解析 userId 和 taskId**（不再信任客户端传的 userId）
2. **验证时间**：15 秒 ≤ 停留时间 ≤ 5 分钟
3. **确保用户存在**：如果 `users` 表中没有该用户，自动创建
4. **更新任务记录**：`user_task_records` 表的 `progress` 字段 +1
5. **更新用户积分**：`user_points` 表
6. **记录积分日志**：`points_logs` 表
7. **创建回调通知记录**：**重点** 插入 `reward_callbacks` 表
8. **提交事务**
9. **删除 token**（防止重复使用）

**返回数据（客户端用于发放奖励）：**

```json
{
  "code": 200,
  "message": "任务完成，奖励已发放",
  "data": {
    "userId": "55", // ✅ 用户ID
    "taskId": "1", // ✅ 任务ID
    "orderId": "ORD1698123456789abc", // ✅ 订单ID（唯一标识）
    "rewardId": "RWD1698123456789xyz", // 奖励ID
    "coins": 100, // ✅ 奖励积分数量
    "totalCount": 10, // 任务总次数
    "completedCount": 3, // 已完成次数
    "timestamp": 1698123456789
  }
}
```

---

## 关键数据流转

### 客户端收到的关键信息

当任务验证成功后，客户端会收到以下关键信息：

```javascript
const reward = res.data;

console.log("用户ID:", reward.userId); // "55"
console.log("任务ID:", reward.taskId); // "1"
console.log("订单ID:", reward.orderId); // "ORD1698123456789abc"
console.log("奖励积分:", reward.coins); // 100
```

### 客户端发放奖励

客户端可以根据这些信息，调用自己的系统给用户发放奖励：

```javascript
// 示例：调用客户端自己的奖励系统
async function rewardUser(reward) {
  // 调用自己的API给用户发放奖励
  await yourClientAPI.giveReward({
    userId: reward.userId,
    taskId: reward.taskId,
    orderId: reward.orderId, // 唯一标识，防止重复发放
    amount: reward.coins,
  });

  // 可选：通知服务端已发放
  // await notifyServerRewardCompleted(reward.orderId);
}
```

---

## reward_callbacks 表的作用

### 1. 记录奖励通知

每次任务完成后，服务端都会在 `reward_callbacks` 表中插入一条记录：

```sql
INSERT INTO reward_callbacks
  (order_id, user_id, task_id, reward_points, callback_status, created_at, updated_at)
VALUES
  ('ORD1698123456789abc', 55, 1, 100, 0, NOW(), NOW());
```

### 2. 防止重复发放

通过 `order_id` 可以防止重复发放奖励：

```javascript
// 客户端在发放奖励前检查
const alreadyRewarded = await checkIfOrderProcessed(orderId);
if (alreadyRewarded) {
  console.log("该订单已处理，跳过发放");
  return;
}
```

### 3. 查询奖励记录

客户端可以查询某个用户的所有奖励记录：

```sql
SELECT * FROM reward_callbacks
WHERE user_id = 55
ORDER BY created_at DESC;
```

---

## 可选：服务端主动回调

如果客户端提供了回调 URL，服务端可以主动推送奖励信息：

### 配置回调 URL

在任务配置或用户设置中添加 `callback_url` 字段。

### 服务端推送

```typescript
// 服务端会自动向callback_url发送POST请求
POST https://your-client-api.com/reward-callback
Content-Type: application/json

{
  "orderId": "ORD1698123456789abc",
  "userId": 55,
  "taskId": 1,
  "rewardPoints": 100,
  "timestamp": 1698123456789
}
```

### 重试机制

- 最大重试次数：3 次
- 重试间隔：5 分钟
- 状态追踪：`callback_status` 字段（0-待通知，1-成功，2-失败）

---

## 数据一致性保证

### 1. 事务保证

所有数据库操作都在事务中进行，确保原子性：

```typescript
await connection.beginTransaction();
try {
  // 1. 更新 user_task_records
  // 2. 更新 user_points
  // 3. 插入 points_logs
  // 4. 更新 task_statistics
  // 5. 插入 reward_callbacks ← 关键
  await connection.commit();
} catch (error) {
  await connection.rollback();
  throw error;
}
```

### 2. 用户自动创建

避免外键约束错误，如果用户不存在会自动创建：

```typescript
// 确保用户在 users 表中存在
const [userRows] = await connection.query("SELECT id FROM users WHERE id = ?", [
  userId,
]);
if (userRows.length === 0) {
  await connection.query(
    `INSERT INTO users (id, username, created_at, updated_at) 
     VALUES (?, ?, NOW(), NOW())`,
    [userId, `user_${userId}`]
  );
}
```

---

## 前端完整示例

```javascript
// 1. 点击任务
async handleTaskClick(task) {
  try {
    // 生成token
    const res = await generateTaskToken(task.id);
    const token = res.data.token;

    // 保存token
    localStorage.setItem("currentTaskToken", token);
    localStorage.setItem("currentTaskId", task.id);

    // 跳转到H5
    window.location.href = task.jumpUrl;
  } catch (error) {
    Toast({ message: "生成token失败" });
  }
}

// 2. 监听用户返回
mounted() {
  document.addEventListener("visibilitychange", this.handleVisibilityChange);
}

handleVisibilityChange() {
  if (!document.hidden) {
    const token = localStorage.getItem("currentTaskToken");
    if (token) {
      this.verifyTaskCompletion();
    }
  }
}

// 3. 验证任务完成
async verifyTaskCompletion() {
  const token = localStorage.getItem("currentTaskToken");

  try {
    const res = await verifyTaskComplete(token);

    if (res.code === 200 && res.data) {
      const reward = res.data;

      // ✅ 关键数据
      console.log('用户ID:', reward.userId);
      console.log('任务ID:', reward.taskId);
      console.log('订单ID:', reward.orderId);  // 唯一标识
      console.log('奖励积分:', reward.coins);

      // 显示成功提示
      Toast({
        message: `恭喜完成任务！获得 ${reward.coins} 金币`,
        duration: 3000
      });

      // 清除token
      localStorage.removeItem("currentTaskToken");
      localStorage.removeItem("currentTaskId");

      // 刷新数据
      this.loadUserPoints();
      this.loadWelfareTasks();

      // 可选：调用客户端自己的奖励系统
      // await this.rewardUserInClientSystem(reward);
    }
  } catch (error) {
    Toast({ message: "任务验证失败" });
  }
}
```

---

## 总结

### 核心机制

1. **服务端验证任务完成** → 插入 `reward_callbacks` 表
2. **返回关键信息给客户端**：`userId`、`taskId`、`orderId`、`coins`
3. **客户端收到数据后**，根据这些信息给自己的用户发放奖励
4. **`order_id` 作为唯一标识**，防止重复发放

### 优势

- ✅ 数据可追溯：所有奖励记录都在数据库中
- ✅ 防重复发放：通过 `order_id` 唯一标识
- ✅ 灵活性高：客户端可以自行决定如何发放奖励
- ✅ 支持回调：可选的服务端主动推送机制
- ✅ 数据一致性：事务保证，用户自动创建

### 数据流向

```
用户完成任务
    ↓
服务端验证（15秒+）
    ↓
插入 reward_callbacks 表
    ↓
返回：userId, taskId, orderId, coins
    ↓
客户端收到数据
    ↓
客户端调用自己的系统发放奖励
    ↓
完成
```

---

## 附录：相关 API

- `POST /api/offerwall/tasks/generate-token` - 生成任务 token
- `POST /api/offerwall/tasks/verify-complete` - 验证任务完成
- `GET /api/offerwall/welfare/tasks` - 获取任务列表

所有 API 都需要携带签名参数：`userId`, `channel`, `time`, `sign`
