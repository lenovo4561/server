# 任务完成回调流程实现说明

## 📋 需求

在用户完成任务后，按以下顺序执行：

1. 用户完成任务（等待 15 秒）
2. **先调用客户端后台的回调接口** `/api/task/callback`（通知客户端给用户加金币）
3. 等待客户端接口返回 `200` 状态码和 `success: true` 或 `message: "ok"`
4. **然后才返回** `/api/offerwall/tasks/verify-complete` 的数据
5. 客户端收到数据后，自动刷新 `/api/getUserCoins` 获取最新金币

## 🔄 完整流程

```
用户操作                积分墙后端                     客户端后端                    客户端前端
   |                      |                           |                          |
   |--点击"去完成"-------->|                           |                          |
   |                      |--返回token--------------->|                          |
   |                      |                           |                          |
   |--跳转到H5页面-------->|                           |                          |
   |  (等待15秒)           |                           |                          |
   |                      |                           |                          |
   |--返回应用------------>|                           |                          |
   |--调用verify--------->|                           |                          |
   |                      |--1.验证时间是否>=15秒----->|                          |
   |                      |--2.更新数据库(事务)------->|                          |
   |                      |--3.提交事务-------------->|                          |
   |                      |                           |                          |
   |                      |--4.调用回调接口---------->|                          |
   |                      |   POST /api/task/callback |                          |
   |                      |   {userId,taskId,orderId, |                          |
   |                      |    coins,completedCount}  |                          |
   |                      |                           |--更新用户金币----------->|
   |                      |                           |--记录回调日志----------->|
   |                      |<--返回200,success:true----|                          |
   |                      |                           |                          |
   |                      |--5.查询任务列表---------->|                          |
   |                      |                           |                          |
   |<--6.返回任务列表------|                           |                          |
   |   {code:200,message: |                           |                          |
   |    "ok",data:[...]}  |                           |                          |
   |                      |                           |                          |
   |--7.前端刷新金币---------------------------------->|--调用getUserCoins------>|
   |                      |                           |<--返回最新金币-----------|
   |<--显示最新金币和任务进度-------------------------------------------|
```

## 🛠️ 代码修改

### 1. 后端: `server/src/services/taskToken.service.ts`

#### 1.1 添加 axios 导入

```typescript
import axios from "axios";
```

#### 1.2 在提交事务后、返回数据前调用回调接口

```typescript
// 提交事务
await connection.commit();

// 删除已使用的token
await redis.del(redisKey);

// 🔔 调用客户端后台的回调接口（通知客户端给用户加金币）
if (callbackUrl) {
  try {
    console.log(`[TaskToken] 🔔 开始调用客户端回调接口: ${callbackUrl}`);

    const callbackResponse = await axios.post(
      callbackUrl,
      {
        userId: userId.toString(),
        taskId: taskId.toString(),
        orderId,
        coins: rewardPoints,
        totalCount: task.total_count || 0,
        completedCount,
        timestamp: callbackTimestamp,
        timezone: "Asia/Shanghai",
      },
      {
        timeout: 10000, // 10秒超时
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    // 检查回调是否成功
    if (callbackResponse.status !== 200) {
      throw new Error(`客户端回调返回非200状态码: ${callbackResponse.status}`);
    }

    // 检查返回消息
    const responseData = callbackResponse.data;
    if (
      responseData.success === false ||
      (responseData.message &&
        responseData.message.toLowerCase() !== "ok" &&
        !responseData.message.includes("成功"))
    ) {
      throw new Error(`客户端回调失败: ${responseData.message || "未知错误"}`);
    }

    // 更新回调状态为成功
    await pool.query(
      `UPDATE reward_callbacks 
       SET callback_status = 1, 
           callback_response = ?,
           updated_at = NOW()
       WHERE order_id = ?`,
      [JSON.stringify(callbackResponse.data), orderId]
    );

    console.log(`[TaskToken] ✅ 回调成功: orderId=${orderId}`);
  } catch (callbackError) {
    console.error(`[TaskToken] ❌ 客户端回调失败:`, callbackError.message);

    // 更新回调状态为失败
    await pool.query(
      `UPDATE reward_callbacks 
       SET callback_status = 2,
           callback_response = ?,
           updated_at = NOW()
       WHERE order_id = ?`,
      [
        JSON.stringify({
          error: callbackError.message,
          stack: callbackError.stack,
        }),
        orderId,
      ]
    );

    // 回调失败时，抛出错误，不返回任务列表
    throw new Error(`客户端回调失败，无法发放奖励: ${callbackError.message}`);
  }
}

// 查询任务列表...
```

### 2. 前端: `film/src/pages/My/children/TaskCenter.vue`

#### 2.1 接收响应后自动刷新金币（已实现）

```javascript
// 判断条件：状态码 200 && message == "ok"
if (res.code === 200 && res.message === "ok") {
  // 更新任务列表...

  // 清除localStorage中的token
  localStorage.removeItem("currentTaskToken");
  localStorage.removeItem("currentTaskId");

  // ✅ 刷新金币（调用 /api/getUserCoins）
  this.loadUserPoints();
}
```

#### 2.2 `loadUserPoints` 方法调用客户端接口（已实现）

```javascript
async loadUserPoints() {
  try {
    console.log("[TaskCenter] 开始加载用户金币...");

    // 调用客户端后端接口 /api/getUserCoins
    const res = await getUserCoins();

    if (res.success_code === 200 && res.data) {
      this.userCoins = res.data.coin_balance || 0;
      console.log("[TaskCenter] ✅ 金币加载成功，总金币:", this.userCoins);
    }
  } catch (error) {
    console.error("[TaskCenter] ❌ 获取金币失败:", error);
  }
}
```

## ✅ 关键特性

### 1. **同步调用确保数据一致性**

- 回调接口必须成功返回，才会继续返回任务列表
- 如果回调失败，会抛出异常，前端会收到错误信息

### 2. **回调状态记录**

- 成功：`callback_status = 1`，保存响应数据
- 失败：`callback_status = 2`，保存错误信息

### 3. **灵活的成功判断**

支持多种响应格式：

- `{ success: true }`
- `{ message: "ok" }`
- `{ message: "奖励发放成功" }`

### 4. **超时保护**

- 回调请求设置 10 秒超时
- 防止客户端接口响应过慢导致积分墙接口超时

### 5. **前端自动刷新**

- 收到 `code: 200, message: "ok"` 后自动调用 `loadUserPoints()`
- 显示最新的金币余额

## 🧪 测试步骤

### 1. 启动所有服务

```bash
# 终端1: 启动积分墙后端
cd server
npm run dev

# 终端2: 启动客户端后端
cd film_api
node app.js

# 终端3: 启动客户端前端
cd film
npm run dev
```

### 2. 使用测试脚本

```bash
# 终端4: 运行测试脚本
cd server
node test_callback_flow.js
```

### 3. 手动测试

1. 在 film 项目中打开任务中心页面
2. 点击"阅读 2 篇不同的文章"任务
3. 跳转到 H5 页面，等待 15 秒
4. 返回任务中心页面

**期望结果：**

- 服务器控制台显示回调调用日志
- film_api 控制台显示接收回调并更新金币
- 浏览器显示任务进度更新（如 0/2 → 1/2）
- 页面顶部金币余额自动刷新

### 4. 检查日志

**积分墙后端日志：**

```
[TaskToken] 任务完成: userId=55, taskId=14, rewardId=...
[TaskToken] 🔔 开始调用客户端回调接口: http://localhost:4000/api/task/callback
[TaskToken] 回调参数: { userId: '55', taskId: '14', orderId: '...', coins: 10, ... }
[TaskToken] ✅ 客户端回调成功: {...}
[TaskToken] ✅ 回调状态已更新为成功: orderId=...
[TaskToken] 查询到 X 个任务（包含用户完成状态）
```

**客户端后端日志：**

```
========== 收到任务完成回调 ==========
请求参数: { userId: '55', taskId: '14', orderId: '...', coins: 10, ... }
[回调] 用户ID: 55 -> 55
[回调] 开始更新用户 55 的金币，增加 10
✅ 回调处理成功!
   - 用户: 55
   - 订单: ORD...
   - 奖励: +10 金币
   - 新余额: 150 金币
========================================
```

**浏览器控制台日志：**

```
[TaskCenter] 验证响应: { code: 200, message: 'ok', data: [...] }
[TaskCenter] ✅ 任务完成，收到任务列表数据
[TaskCenter] 📊 处理任务数据: ID=14, userProgress=1, targetCount=2
[TaskCenter] 开始加载用户金币...
[getUserCoins] 响应数据: { success_code: 200, data: { coin_balance: 150 } }
[TaskCenter] ✅ 金币加载成功，总金币: 150
```

## 🔍 故障排查

### 问题 1: 回调接口调用失败

**症状：** 服务器日志显示 `❌ 客户端回调失败`

**检查：**

1. `apps` 表中的 `callback_url` 是否正确配置
2. 客户端后端（film_api）是否正常运行
3. 端口是否正确（默认 4000）
4. 防火墙是否阻止请求

**解决：**

```sql
-- 检查回调地址配置
SELECT app_key, name, callback_url, status FROM apps WHERE app_secret = 'testsecret456';

-- 更新回调地址
UPDATE apps SET callback_url = 'http://localhost:4000/api/task/callback' WHERE app_secret = 'testsecret456';
```

### 问题 2: 客户端返回非 200 状态码

**症状：** `客户端回调返回非200状态码`

**检查：**

1. 客户端接口实现是否正确
2. 参数格式是否符合要求
3. 数据库连接是否正常

### 问题 3: 前端金币未刷新

**症状：** 任务完成但金币不更新

**检查：**

1. `loadUserPoints()` 是否被调用
2. `/api/getUserCoins` 接口是否正常
3. `userId` 是否正确传递

## 📊 数据库表结构

### `reward_callbacks` 表

```sql
callback_status:
  0 - 待处理（初始状态）
  1 - 成功
  2 - 失败

callback_response:
  存储客户端返回的响应数据或错误信息
```

查询回调记录：

```sql
SELECT
  order_id,
  user_id,
  task_id,
  reward_points,
  callback_status,
  callback_response,
  created_at
FROM reward_callbacks
WHERE user_id = 55
ORDER BY created_at DESC
LIMIT 10;
```

## 🎯 总结

这个实现确保了：

1. ✅ 回调接口优先调用，成功后才返回数据
2. ✅ 客户端金币立即更新
3. ✅ 前端自动刷新显示最新金币
4. ✅ 完整的错误处理和日志记录
5. ✅ 数据一致性保证（通过事务）

整个流程符合"先回调，后返回"的要求，确保用户体验流畅。
