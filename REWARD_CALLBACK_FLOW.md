# 任务完成奖励回调机制 - 完整流程说明

## 📋 概述

当用户完成任务后，服务端会：

1. 更新任务完成记录表 (`user_task_records`)
2. 更新奖励回调表 (`reward_callbacks`)
3. 根据 `app_secret` 从 `apps` 表查询回调地址
4. 返回完整的奖励信息给客户端
5. 客户端收到信息后，自行给用户发放奖励

---

## 📊 数据库表结构

### 1. apps 表（应用配置表）

存储应用的基本信息和回调配置：

```sql
CREATE TABLE `apps` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL COMMENT '应用名称',
  `app_key` VARCHAR(64) NOT NULL UNIQUE COMMENT '应用标识',
  `app_secret` VARCHAR(128) NOT NULL COMMENT '应用密钥',
  `callback_url` VARCHAR(500) COMMENT '回调地址',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用 1-启用',
  ...
)
```

### 2. reward_callbacks 表（奖励回调记录表）

记录每次任务完成后的奖励信息：

```sql
CREATE TABLE `reward_callbacks` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` VARCHAR(50) NOT NULL COMMENT '订单ID（唯一标识）',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `task_id` INT UNSIGNED NOT NULL COMMENT '任务ID',
  `reward_points` INT NOT NULL DEFAULT 0 COMMENT '奖励积分',
  `task_total_count` INT NOT NULL DEFAULT 0 COMMENT '任务总次数',
  `task_completed_count` INT NOT NULL DEFAULT 0 COMMENT '任务已完成次数',
  `callback_timestamp` BIGINT NOT NULL DEFAULT 0 COMMENT '回调时间戳(毫秒)',
  `timezone` VARCHAR(50) NOT NULL DEFAULT 'Asia/Shanghai' COMMENT '时区',
  `callback_url` VARCHAR(255) COMMENT '回调地址',
  `callback_status` TINYINT NOT NULL DEFAULT 0 COMMENT '回调状态：0-待通知 1-成功 2-失败',
  ...
)
```

---

## 🔄 完整流程

### 步骤 1: 用户点击任务，生成 Token

**前端调用：**

```javascript
POST /api/offerwall/tasks/generate-token
参数：{ taskId: 1 }
+ 签名参数（userId, channel, time, sign）
```

**服务端返回：**

```json
{
  "code": 200,
  "data": {
    "token": "abc123def456...",
    "taskId": 1,
    "expiresIn": 300
  }
}
```

### 步骤 2: 用户跳转到 H5 任务页面

前端保存 token 到 localStorage，然后跳转到任务的 `jumpUrl`。

### 步骤 3: 用户完成任务返回 APP

前端检测页面可见性变化（Page Visibility API），自动验证任务完成。

### 步骤 4: 验证任务完成

**前端调用：**

```javascript
POST /api/offerwall/tasks/verify-complete
参数：{ token: "abc123def456..." }
+ 签名参数（userId, channel, time, sign）
```

**服务端处理逻辑：**

1. **从 Redis 获取 token 数据**

   - 解析出 `userId` 和 `taskId`
   - 验证时间（15-300 秒）

2. **根据 app_secret 查询应用配置**

   ```sql
   SELECT * FROM apps WHERE app_secret = ? AND status = 1
   ```

   - 获取 `callback_url`（回调地址）

3. **获取任务信息**

   ```sql
   SELECT * FROM tasks WHERE id = ? AND status = 1
   ```

4. **更新或创建任务记录**

   ```sql
   -- 如果记录存在，更新进度
   UPDATE user_task_records
   SET progress = progress + 1, completed_at = NOW()
   WHERE user_id = ? AND task_id = ?

   -- 如果记录不存在，插入新记录
   INSERT INTO user_task_records ...
   ```

5. **更新用户积分**

   ```sql
   UPDATE user_points
   SET current_points = current_points + ?, total_earned = total_earned + ?
   WHERE user_id = ?
   ```

6. **记录积分变动日志**

   ```sql
   INSERT INTO points_logs ...
   ```

7. **插入回调通知记录**

   ```sql
   INSERT INTO reward_callbacks
   (order_id, user_id, task_id, reward_points, task_total_count,
    task_completed_count, callback_timestamp, timezone, callback_url, ...)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ...)
   ```

8. **提交事务并删除 token**

**服务端返回（完整奖励信息）：**

```json
{
  "code": 200,
  "data": {
    "userId": "123", // 用户ID - 客户端识别要奖励的用户
    "taskId": "1", // 任务ID - 标识完成的任务
    "orderId": "ORD1729757923456abc", // 订单ID - 唯一标识，防重复
    "rewardId": "RWD1729757923456xyz", // 奖励ID
    "coins": 100, // 奖励积分 - 客户端应发放的数量
    "totalCount": 10, // 任务总次数
    "completedCount": 3, // 已完成次数
    "timestamp": 1729757923456, // 回调时间戳（毫秒）
    "timezone": "Asia/Shanghai", // 时区
    "callbackUrl": "http://localhost:8080/api/client/reward-callback" // 回调地址
  }
}
```

### 步骤 5: 客户端处理奖励

客户端收到返回数据后：

1. **验证订单 ID 的唯一性**（防止重复发放）
2. **给用户发放奖励**
   - 使用 `userId` 识别用户
   - 使用 `coins` 作为奖励数量
   - 使用 `orderId` 作为唯一标识
3. **更新本地数据**
   - 刷新金币余额
   - 更新任务状态
   - 显示完成提示

**前端示例代码：**

```javascript
async verifyTaskCompletion() {
  const token = localStorage.getItem("currentTaskToken");

  const res = await verifyTaskComplete(token);

  if (res.code === 200 && res.data) {
    const {
      userId,
      taskId,
      orderId,
      coins,
      totalCount,
      completedCount,
      timestamp,
      timezone
    } = res.data;

    console.log(`用户 ${userId} 完成任务 ${taskId}`);
    console.log(`订单号：${orderId}`);
    console.log(`奖励金币：${coins}`);
    console.log(`完成进度：${completedCount}/${totalCount}`);
    console.log(`时间戳：${timestamp} (${timezone})`);

    // 显示奖励提示
    Toast({ message: `恭喜完成任务！获得 ${coins} 金币` });

    // 刷新数据
    this.loadUserCoins();
    this.loadWelfareTasks();

    // 清除 token
    localStorage.removeItem("currentTaskToken");
    localStorage.removeItem("currentTaskId");
  }
}
```

---

## 🎯 关键字段说明

| 字段             | 类型         | 说明       | 用途                                 |
| ---------------- | ------------ | ---------- | ------------------------------------ |
| `userId`         | string       | 用户 ID    | 客户端识别要奖励的用户               |
| `taskId`         | string       | 任务 ID    | 标识完成的是哪个任务                 |
| `orderId`        | string       | 订单 ID    | 唯一标识本次奖励，用于防重复和对账   |
| `rewardId`       | string       | 奖励 ID    | 奖励记录的唯一标识                   |
| `coins`          | number       | 奖励积分   | 客户端应该发放的积分数量             |
| `totalCount`     | number       | 任务总次数 | 该任务可完成的总次数（0 表示无限制） |
| `completedCount` | number       | 已完成次数 | 用户已完成该任务的次数               |
| `timestamp`      | number       | 时间戳     | 任务完成的时间（毫秒）               |
| `timezone`       | string       | 时区       | 时间所在时区                         |
| `callbackUrl`    | string\|null | 回调地址   | 如果需要异步回调，使用此地址         |

---

## 🔒 安全机制

### 1. Token 验证

- Token 只能使用一次
- Token 有效期 5 分钟
- Token 必须在 15 秒后才能验证（防止秒刷）

### 2. 订单唯一性

- 每次完成任务生成唯一的 `orderId`
- 客户端应该缓存 `orderId` 防止重复发放

### 3. 签名验证

- 所有请求都需要签名验证
- 签名算法：`md5(sorted_params + app_secret)`

### 4. 数据库事务

- 所有数据库操作在事务中执行
- 失败自动回滚，保证数据一致性

---

## 📈 reward_callbacks 表的作用

`reward_callbacks` 表记录了每次任务完成的完整信息，用于：

1. **审计和对账**

   - 记录每笔奖励的发放情况
   - 提供完整的历史记录

2. **异步回调**（可选功能）

   - 如果客户端提供了 `callback_url`
   - 服务端可以主动推送奖励信息到客户端

3. **重试机制**

   - 记录回调状态和重试次数
   - 支持失败重试

4. **数据分析**
   - 统计任务完成情况
   - 分析用户行为

---

## 🚀 使用示例

### 查询回调记录

```javascript
// 根据订单ID查询
SELECT * FROM reward_callbacks WHERE order_id = 'ORD1729757923456abc';

// 查询用户的所有奖励记录
SELECT * FROM reward_callbacks
WHERE user_id = 123
ORDER BY created_at DESC;

// 查询待回调的记录
SELECT * FROM reward_callbacks
WHERE callback_status = 0
AND retry_count < max_retry;
```

### 更新回调状态

```javascript
// 标记回调成功
UPDATE reward_callbacks
SET callback_status = 1,
    last_callback_time = NOW(),
    callback_response = '{"success": true}'
WHERE order_id = ?;

// 记录回调失败
UPDATE reward_callbacks
SET retry_count = retry_count + 1,
    last_callback_time = NOW(),
    error_message = ?
WHERE order_id = ?;
```

---

## ✅ 总结

整个流程的核心思想是：

1. **服务端负责验证和记录**

   - 验证任务是否真实完成
   - 记录完整的奖励信息到 `reward_callbacks` 表
   - 根据 `app_secret` 查询回调地址

2. **客户端负责发放奖励**

   - 收到服务端返回的完整信息
   - 根据 `userId`、`orderId`、`coins` 等信息
   - 在自己的系统中给用户发放奖励

3. **数据库表提供支撑**
   - `apps` 表：存储应用配置和回调地址
   - `reward_callbacks` 表：记录奖励信息，用于审计、重试、对账

这种设计的优点：

- ✅ 职责分离：服务端验证，客户端发放
- ✅ 数据完整：所有信息都有记录
- ✅ 可追溯性：通过 `orderId` 可以追踪每笔奖励
- ✅ 灵活性：客户端可以根据自己的业务逻辑发放奖励
- ✅ 可扩展：支持异步回调和重试机制
