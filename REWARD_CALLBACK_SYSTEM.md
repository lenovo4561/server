# 任务完成奖励回调通知系统

## 📋 概述

当用户完成任务后，服务端会验证任务完成情况，然后将奖励信息返回给客户端。客户端收到这些信息后，需要自行调用自己的用户系统给用户发放奖励。

`reward_callbacks` 表用于记录所有的奖励通知，方便追踪、对账和重试。

---

## 🗂️ 数据表结构

### reward_callbacks 表

| 字段名             | 类型         | 说明                             |
| ------------------ | ------------ | -------------------------------- |
| id                 | INT          | 主键 ID                          |
| order_id           | VARCHAR(50)  | 订单 ID（唯一标识本次奖励发放）  |
| user_id            | INT          | 用户 ID                          |
| task_id            | INT          | 任务 ID                          |
| reward_points      | INT          | 奖励积分数量                     |
| callback_url       | VARCHAR(255) | 回调地址（可选，用于主动推送）   |
| callback_status    | TINYINT      | 回调状态：0-待通知 1-成功 2-失败 |
| retry_count        | INT          | 重试次数                         |
| max_retry          | INT          | 最大重试次数（默认 3 次）        |
| last_callback_time | DATETIME     | 最后一次回调时间                 |
| callback_response  | TEXT         | 回调响应内容                     |
| error_message      | TEXT         | 错误信息                         |
| created_at         | DATETIME     | 创建时间                         |
| updated_at         | DATETIME     | 更新时间                         |

---

## 🔄 完整流程

### 1. 用户完成任务

```
用户 → 点击任务 → 生成Token → 跳转H5页面 → 停留15秒+ → 返回APP
```

### 2. 客户端发起验证请求

**接口**: `POST /api/offerwall/tasks/verify-complete`

**请求参数**:

```json
{
  "token": "生成的任务token",
  "userId": "用户ID",
  "channel": "CS001",
  "time": "时间戳",
  "sign": "签名"
}
```

### 3. 服务端验证并处理

服务端执行以下操作（在一个数据库事务中）：

1. ✅ 验证 Token 有效性
2. ✅ 检查任务完成条件（15 秒+）
3. ✅ 确保用户存在（自动创建基础用户记录）
4. ✅ 更新或创建任务记录
5. ✅ 更新用户积分
6. ✅ 记录积分变动日志
7. ✅ 更新任务统计
8. ✅ **插入回调通知记录** ⭐
9. ✅ 提交事务
10. ✅ 删除已使用的 Token

### 4. 服务端返回奖励信息

**响应数据**:

```json
{
  "code": 200,
  "message": "任务完成",
  "data": {
    "userId": "55", // 用户ID - 客户端用来识别要奖励哪个用户
    "taskId": "1", // 任务ID - 标识完成的是哪个任务
    "orderId": "ORD1729757891234abc", // 订单ID - 唯一标识本次奖励发放
    "rewardId": "RWD1729757891234def", // 奖励ID - 奖励记录的唯一标识
    "coins": 100, // 奖励积分 - 客户端应该发放的积分数量
    "totalCount": 10, // 任务总次数
    "completedCount": 1, // 已完成次数
    "timestamp": 1729757891234 // 完成时间戳
  }
}
```

### 5. 客户端处理奖励

客户端收到响应后，应该：

1. **根据 `userId` 找到对应用户**
2. **根据 `coins` 给用户发放积分/金币**
3. **使用 `orderId` 做幂等性校验**（防止重复发放）
4. **记录 `orderId` 到自己的订单表**（用于对账）
5. **更新 UI 显示**（刷新金币余额、任务状态等）

**前端处理代码示例** (TaskCenter.vue):

```javascript
async verifyTaskCompletion() {
  try {
    const res = await verifyTaskComplete(token);

    if (res.code === 200 && res.data) {
      const reward = res.data;

      // ⭐ 客户端收到这些信息后，调用自己的奖励接口
      console.log('收到奖励通知:', {
        userId: reward.userId,      // 要奖励的用户
        taskId: reward.taskId,      // 完成的任务
        orderId: reward.orderId,    // 订单ID（防重）
        coins: reward.coins         // 奖励数量
      });

      // 客户端应该：
      // 1. 检查 orderId 是否已经处理过（防重复）
      // 2. 给用户发放 coins 积分
      // 3. 记录 orderId 到订单表
      // 4. 刷新UI

      Toast({
        message: `恭喜完成任务！获得 ${reward.coins} 金币`,
        position: "middle",
        duration: 3000
      });

      // 刷新页面数据
      this.loadUserPoints();
      this.loadWelfareTasks();
    }
  } catch (error) {
    console.error('任务验证失败:', error);
  }
}
```

---

## 📊 回调通知记录用途

### 1. 防止重复发放

使用 `order_id` 作为唯一标识，客户端可以检查该订单是否已经处理过。

```sql
-- 客户端检查订单是否已处理
SELECT * FROM client_orders WHERE order_id = 'ORD1729757891234abc';
```

### 2. 对账和审计

管理员可以查询 `reward_callbacks` 表，了解所有奖励发放情况。

```sql
-- 查询某个用户的所有奖励记录
SELECT * FROM reward_callbacks WHERE user_id = 55 ORDER BY created_at DESC;

-- 查询某天的奖励统计
SELECT
  COUNT(*) as total_rewards,
  SUM(reward_points) as total_points,
  callback_status
FROM reward_callbacks
WHERE DATE(created_at) = '2025-10-24'
GROUP BY callback_status;
```

### 3. 故障排查

当客户端没有收到奖励时，可以查询该表确认服务端是否已经生成记录。

```sql
-- 查询特定订单的状态
SELECT * FROM reward_callbacks WHERE order_id = 'ORD1729757891234abc';
```

### 4. 主动推送（可选功能）

如果客户端提供了 `callback_url`，服务端可以主动推送奖励信息。

```typescript
// 使用 callback.service.ts 发送主动通知
import callbackService from "./services/callback.service";

// 发送单个回调
await callbackService.sendCallback("ORD1729757891234abc");

// 批量重试失败的回调
await callbackService.retryFailedCallbacks();
```

---

## 🔧 客户端集成步骤

### Step 1: 接收服务端返回的数据

```javascript
const res = await verifyTaskComplete(token);
const { userId, taskId, orderId, coins } = res.data;
```

### Step 2: 防重复检查

```javascript
// 检查 orderId 是否已经处理过
const isProcessed = await checkOrderProcessed(orderId);
if (isProcessed) {
  console.log("订单已处理，跳过");
  return;
}
```

### Step 3: 给用户发放奖励

```javascript
// 调用客户端自己的奖励接口
await rewardUser({
  userId: userId,
  amount: coins,
  orderId: orderId,
  source: "task_completion",
  taskId: taskId,
});
```

### Step 4: 记录订单到本地

```javascript
// 保存订单记录，用于防重和对账
await saveOrder({
  orderId: orderId,
  userId: userId,
  taskId: taskId,
  amount: coins,
  status: "completed",
  createdAt: new Date(),
});
```

---

## 🎯 关键点总结

| 项目                | 说明                                         |
| ------------------- | -------------------------------------------- |
| **orderId**         | 订单 ID 是唯一标识，客户端必须用它做防重处理 |
| **userId**          | 客户端根据这个 ID 找到对应用户并发放奖励     |
| **coins**           | 客户端应该发放的积分/金币数量                |
| **callback_status** | 0=待处理，1=成功，2=失败                     |
| **重试机制**        | 失败的回调可以通过定时任务自动重试           |
| **幂等性**          | 客户端必须确保同一个 orderId 只处理一次      |

---

## 📝 数据库查询示例

### 查询待处理的回调

```sql
SELECT * FROM reward_callbacks
WHERE callback_status = 0
AND retry_count < max_retry;
```

### 查询失败的回调

```sql
SELECT * FROM reward_callbacks
WHERE callback_status = 2
ORDER BY created_at DESC;
```

### 查询用户奖励明细

```sql
SELECT
  r.*,
  t.title as task_title
FROM reward_callbacks r
LEFT JOIN tasks t ON r.task_id = t.id
WHERE r.user_id = 55
ORDER BY r.created_at DESC;
```

### 统计每日奖励发放

```sql
SELECT
  DATE(created_at) as date,
  COUNT(*) as total_orders,
  SUM(reward_points) as total_points,
  SUM(CASE WHEN callback_status = 1 THEN 1 ELSE 0 END) as success_count,
  SUM(CASE WHEN callback_status = 2 THEN 1 ELSE 0 END) as fail_count
FROM reward_callbacks
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

---

## ⚠️ 注意事项

1. **客户端必须实现防重机制**：使用 `orderId` 检查是否已经处理过
2. **保存订单记录**：将 `orderId` 保存到客户端的订单表，用于对账
3. **错误处理**：如果发放奖励失败，客户端应该记录错误日志
4. **幂等性**：确保同一个 `orderId` 只发放一次奖励
5. **对账**：定期比对 `reward_callbacks` 表和客户端的订单表

---

## 🚀 完整示例代码

### 客户端完整实现

```javascript
// TaskCenter.vue
async verifyTaskCompletion() {
  const token = localStorage.getItem("currentTaskToken");

  if (!token) {
    console.log("没有待验证的token");
    return;
  }

  try {
    console.log("开始验证任务完成，token:", token);

    Toast({
      message: "正在验证任务完成...",
      position: "middle",
      duration: 1500
    });

    // 调用验证接口
    const res = await verifyTaskComplete(token);

    if (res.code === 200 && res.data) {
      const reward = res.data;

      console.log("✅ 收到奖励通知:", {
        userId: reward.userId,
        taskId: reward.taskId,
        orderId: reward.orderId,
        coins: reward.coins
      });

      // ⭐ 关键步骤：
      // 1. 检查订单是否已处理（防重）
      const isProcessed = await this.checkOrderProcessed(reward.orderId);
      if (isProcessed) {
        console.log("订单已处理，跳过:", reward.orderId);
        Toast({
          message: "该奖励已发放",
          position: "middle",
          duration: 2000
        });
        return;
      }

      // 2. 给用户发放奖励（调用客户端自己的接口）
      await this.rewardUser({
        userId: reward.userId,
        amount: reward.coins,
        orderId: reward.orderId,
        source: 'task_completion',
        taskId: reward.taskId
      });

      // 3. 保存订单记录
      await this.saveOrder(reward);

      // 4. 显示成功消息
      Toast({
        message: `恭喜完成任务！获得 ${reward.coins} 金币`,
        position: "middle",
        duration: 3000
      });

      // 5. 清除token
      localStorage.removeItem("currentTaskToken");
      localStorage.removeItem("currentTaskId");

      // 6. 刷新页面数据
      this.loadUserPoints();
      this.loadWelfareTasks();
    } else {
      Toast({
        message: res.message || "任务验证失败",
        position: "middle",
        duration: 2000
      });
    }
  } catch (error) {
    console.error("❌ 任务验证失败:", error);
    Toast({
      message: "任务验证失败，请重试",
      position: "middle",
      duration: 2000
    });
  }
},

// 检查订单是否已处理
async checkOrderProcessed(orderId) {
  // TODO: 实现检查逻辑
  // 查询客户端的订单表
  return false;
},

// 给用户发放奖励
async rewardUser(params) {
  // TODO: 调用客户端的奖励接口
  console.log("发放奖励:", params);
},

// 保存订单记录
async saveOrder(reward) {
  // TODO: 保存到客户端的订单表
  console.log("保存订单:", reward);
}
```

---

## 📚 相关文件

- `server/src/services/taskToken.service.ts` - 任务 Token 验证服务
- `server/src/services/callback.service.ts` - 回调通知服务
- `server/create_callback_table.sql` - 数据表创建脚本
- `film/src/pages/My/children/TaskCenter.vue` - 前端任务中心页面
- `film/src/api/offerwall.js` - 前端 API 调用

---

## 🔗 相关接口

| 接口                                   | 方法 | 说明           |
| -------------------------------------- | ---- | -------------- |
| `/api/offerwall/tasks/generate-token`  | POST | 生成任务 Token |
| `/api/offerwall/tasks/verify-complete` | POST | 验证任务完成   |
| `/api/offerwall/welfare/tasks`         | GET  | 获取任务列表   |

---

生成时间: 2025-10-24
