# 任务 Token 生成接口实现总结

## 📋 需求说明

客户端在用户点击任务"去完成"按钮前，需要向服务端发起请求获取一个唯一的 token，用于后续验证任务完成情况。

**Token 生成格式：**

```
token = md5(userId=xxx&task_id=xxx&time=xxx&app_secret=xxx)
```

## 🎯 实现概览

### 1. 路由配置

**文件：** `server/src/routes/offerwall.routes.ts`

新增两个路由：

```typescript
// 生成任务token
POST /api/offerwall/tasks/generate-token
参数: { channel, userId, taskId, time, sign }
返回: { code: 200, data: { token, timestamp, taskId } }

// 验证任务完成
POST /api/offerwall/tasks/verify-complete
参数: { channel, userId, token, time, sign }
返回: { code: 200, data: { userId, coins, taskId, ... } }
```

### 2. 签名验证中间件

**文件：** `server/src/middleware/signature.middleware.ts`

**修改内容：**

- 验证请求签名（基于 channel 和 app_secret）
- 将 `app_secret` 附加到 `req.appSecret`
- 将用户信息附加到 `req.clientInfo`

**签名算法：**

```javascript
// 1. 参数按字典序排列（除sign外）
const signString = "channel=CS001&taskId=1&time=1234567890&userId=55";

// 2. 拼接app_secret
const fullString = signString + app_secret;

// 3. 计算MD5
const sign = md5(fullString);
```

### 3. 控制器层

**文件：** `server/src/controllers/taskToken.controller.ts`

**修改内容：**

- 从 `req.clientInfo` 获取 userId（来自签名验证）
- 从 `req.appSecret` 获取 app_secret（来自签名验证）
- 调用 service 层生成/验证 token
- 添加详细的日志输出

### 4. 服务层

**文件：** `server/src/services/taskToken.service.ts`

**已有功能（无需修改）：**

- ✅ `generateTaskToken()`: 生成 MD5 token
- ✅ `verifyAndCompleteTask()`: 验证 token 并发放奖励
- ✅ Token 格式：`md5(userId=xxx&task_id=xxx&time=xxx&app_secret=xxx)`
- ✅ Token 存储：MemoryStore（可替换为 Redis）
- ✅ Token 有效期：5 分钟
- ✅ 时间验证：最小 15 秒，最大 300 秒

### 5. Koa 适配器

**文件：** `server/src/utils/koa-adapter.ts`

**修改内容：**

- 添加 `appSecret` 的 getter/setter
- 支持从 `ctx.state.appSecret` 读取

## 🔐 认证流程

```
1. 客户端发起请求
   ├─ 参数: userId, taskId, channel, time
   └─ 添加签名: sign = md5(参数字典序 + app_secret)

2. 服务端签名验证中间件
   ├─ 验证 channel 是否合法
   ├─ 验证时间戳（5分钟内）
   ├─ 验证签名是否正确
   ├─ 提取 app_secret 并附加到 req.appSecret
   └─ 提取 clientInfo 并附加到 req.clientInfo

3. 控制器处理请求
   ├─ 获取 userId (req.clientInfo.userId)
   ├─ 获取 taskId (req.body.taskId)
   ├─ 获取 app_secret (req.appSecret)
   └─ 调用 service 生成 token

4. Service 生成 token
   ├─ 获取当前时间戳
   ├─ 生成字符串: userId=xxx&task_id=xxx&time=xxx&app_secret=xxx
   ├─ 计算 MD5: token = md5(字符串)
   ├─ 存储到 MemoryStore（5分钟过期）
   └─ 返回 { token, timestamp, taskId }

5. 客户端接收 token
   ├─ 保存到 localStorage
   └─ 跳转到 H5 任务页面

6. 用户完成任务返回
   ├─ 客户端调用验证接口
   ├─ 传递 token
   ├─ 服务端验证时间差（15秒-5分钟）
   └─ 发放奖励
```

## 📊 数据库配置

**文件：** `server/src/middleware/signature.middleware.ts`

```typescript
const PRODUCTS = {
  CS001: {
    key: "804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512",
    name: "测试产品",
  },
};
```

**说明：** channel（app_key）与 app_secret 的对应关系

## 🧪 测试方法

### 方法 1: 使用测试脚本

```bash
cd server
node test-task-token.js
```

### 方法 2: 手动计算签名

```javascript
const crypto = require("crypto");

const params = {
  channel: "CS001",
  userId: "55",
  taskId: 1,
  time: Date.now(),
};

// 按字典序排序并拼接
const keys = Object.keys(params).sort();
const signString = keys.map((k) => `${k}=${params[k]}`).join("&");

// 拼接app_secret并计算MD5
const appSecret =
  "804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512";
const sign = crypto
  .createHash("md5")
  .update(signString + appSecret)
  .digest("hex");

console.log("签名:", sign);
```

### 方法 3: 使用 HTTP 文件

打开 `server/test-task-token.http` 在 VS Code 中测试

## 📝 API 接口文档

### 1. 生成任务 token

**接口:** `POST /api/offerwall/tasks/generate-token`

**请求参数:**

```json
{
  "channel": "CS001", // 必填，应用标识
  "userId": "55", // 必填，用户ID
  "taskId": 1, // 必填，任务ID
  "time": 1730000000000, // 必填，时间戳（毫秒）
  "sign": "..." // 必填，签名
}
```

**响应示例:**

```json
{
  "code": 200,
  "message": "生成任务token成功",
  "data": {
    "token": "abc123...",
    "timestamp": 1730000000000,
    "taskId": 1
  }
}
```

### 2. 验证任务完成

**接口:** `POST /api/offerwall/tasks/verify-complete`

**请求参数:**

```json
{
  "channel": "CS001", // 必填，应用标识
  "userId": "55", // 必填，用户ID
  "token": "abc123...", // 必填，任务token
  "time": 1730000000000, // 必填，时间戳（毫秒）
  "sign": "..." // 必填，签名
}
```

**响应示例:**

```json
{
  "code": 200,
  "message": "任务完成，奖励已发放",
  "data": {
    "userId": "55",
    "coins": 100,
    "taskId": "1",
    "orderId": "...",
    "rewardId": "...",
    "totalCount": 1,
    "completedCount": 1,
    "timestamp": 1730000000000
  }
}
```

## ⚠️ 注意事项

1. **签名验证：** 所有请求必须包含有效签名，否则返回 403
2. **时间戳验证：** 请求时间戳不能超过当前时间 ±5 分钟
3. **Token 有效期：** Token 在 5 分钟内有效
4. **最小停留时间：** 验证完成时必须至少过去 15 秒
5. **最大停留时间：** 验证完成时不能超过 300 秒（5 分钟）
6. **用户 ID 匹配：** 验证时的 userId 必须与生成 token 时的一致

## 🚀 启动服务

```bash
# 启动服务端
cd server
npm run dev

# 启动前端
cd film
npm run dev
```

## ✅ 修改文件清单

1. ✅ `server/src/routes/offerwall.routes.ts` - 添加两个路由
2. ✅ `server/src/middleware/signature.middleware.ts` - 添加 appSecret 传递
3. ✅ `server/src/controllers/taskToken.controller.ts` - 修改获取参数逻辑
4. ✅ `server/src/utils/koa-adapter.ts` - 添加 appSecret 支持
5. ✅ `film/src/pages/My/children/TaskCenter.vue` - 修改 handleTaskClick 方法
6. ✅ `film/src/api/offerwall.js` - 已有 generateTaskToken API

## 📌 已有功能（无需修改）

- ✅ `server/src/services/taskToken.service.ts` - Token 生成和验证逻辑
- ✅ `film/src/api/offerwall.js` - API 方法和签名拦截器
- ✅ `film/src/utils/signature.js` - 前端签名生成工具

## 🎉 实现完成！

现在服务端已经提供了完整的 token 生成和验证接口，客户端可以按照以下流程使用：

1. 用户点击"去完成" → 调用 `generateTaskToken(taskId)`
2. 获取 token → 保存并跳转到 H5 页面
3. 用户完成任务返回 → 调用 `verifyTaskComplete(token)`
4. 验证成功 → 发放奖励

Token 格式完全符合需求：`md5(userId=xxx&task_id=xxx&time=xxx&app_secret=xxx)`
