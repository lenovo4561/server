# 回调 404 错误诊断与解决

## 🐛 **错误信息**

```
message: "客户端回调失败，无法发放奖励: Request failed with status code 404"
```

## 🔍 **问题诊断过程**

### 1. 检查 film_api 服务状态

```bash
netstat -ano | findstr ":4000"
```

**结果:** ✅ film_api 服务正在运行（端口 4000 被占用）

### 2. 测试回调接口可访问性

```bash
Invoke-WebRequest -Uri "http://localhost:4000/api/task/callback" -Method POST -ContentType "application/json" -Body '{"userId":"55","taskId":"14","orderId":"TEST123","coins":10}'
```

**结果:** ✅ 接口可以访问，返回 200 状态码

### 3. 检查数据库配置

```bash
node check_callback_config.js
```

**结果:** ❌ **发现问题！**

**数据库中的配置（错误）:**

```
callback_url: 'http://localhost:8080/api/client/reward-callback'
```

**正确的配置应该是:**

```
callback_url: 'http://localhost:4000/api/task/callback'
```

### 4. 检查回调记录

在 `reward_callbacks` 表中看到：

```
callback_url: 'http://localhost:8080/api/client/reward-callback'
callback_status: 2 (失败)
callback_response: "Request failed with status code 404"
```

## 🎯 **根本原因**

数据库 `apps` 表中的 `callback_url` 配置错误：

| 配置项 | 错误值                      | 正确值             |
| ------ | --------------------------- | ------------------ |
| 端口   | 8080                        | 4000               |
| 路径   | /api/client/reward-callback | /api/task/callback |

**为什么会返回 404？**

- 积分墙后端读取数据库中的 `callback_url`
- 尝试调用 `http://localhost:8080/api/client/reward-callback`
- 但是该端口和路径都不存在
- 导致 404 错误

## ✅ **解决方案**

### 修复步骤

1. **更新数据库配置**

```bash
cd server
node fix_callback_url.js
```

2. **验证配置已更新**

```sql
SELECT id, name, callback_url FROM apps WHERE id = 3;
```

**期望结果:**

```
callback_url: 'http://localhost:4000/api/task/callback'
```

3. **重启 server 服务**（使新配置生效）

```bash
cd server
# 停止当前服务 (Ctrl+C)
npm run dev
```

4. **测试完整流程**

```bash
cd server
node test_callback_flow.js
```

### 手动修复（SQL）

如果不想使用脚本，也可以直接执行 SQL：

```sql
UPDATE apps
SET callback_url = 'http://localhost:4000/api/task/callback'
WHERE id = 3;
```

## 🧪 **验证修复**

### 方法 1: 使用测试脚本

```bash
cd server
node test_callback_flow.js
```

**期望结果:**

```
✅ Token生成成功
⏳ 等待15秒...
✅ 任务验证成功
🔔 客户端回调成功
✅ 任务列表返回成功
```

### 方法 2: 检查回调记录

```sql
SELECT
  order_id,
  user_id,
  callback_url,
  callback_status,  -- 应该是 1 (成功)
  callback_response,
  created_at
FROM reward_callbacks
ORDER BY created_at DESC
LIMIT 1;
```

**期望结果:**

- `callback_status` = 1 (成功)
- `callback_response` 包含 `{"success":true,"message":"ok"}`

### 方法 3: 查看服务器日志

**积分墙后端 (server):**

```
[TaskToken] 🔔 开始调用客户端回调接口: http://localhost:4000/api/task/callback
[TaskToken] ✅ 客户端回调成功: { success: true, message: 'ok', data: {...} }
[TaskToken] ✅ 回调状态已更新为成功
```

**客户端后端 (film_api):**

```
========== 收到任务完成回调 ==========
请求时间: 2025-10-27T...
[回调] 用户ID: 55
[回调] 任务ID: 14
[回调] 订单ID: ORD...
[回调] 奖励金币: 10
✅ 回调处理成功!
   - 当前余额: 150
   - 处理耗时: 45ms
```

## 📋 **正确的配置清单**

### apps 表配置

```sql
SELECT id, name, callback_url, status FROM apps WHERE id = 3;
```

| id  | name     | callback_url                            | status |
| --- | -------- | --------------------------------------- | ------ |
| 3   | 渣渣电影 | http://localhost:4000/api/task/callback | 1      |

### film_api 端口

- **配置文件:** `film_api/app.js`
- **端口:** 4000
- **启动命令:** `node app.js`

### 回调接口

- **URL:** `http://localhost:4000/api/task/callback`
- **方法:** POST
- **Content-Type:** application/json
- **请求体:**
  ```json
  {
    "userId": "55",
    "taskId": "14",
    "orderId": "ORD...",
    "coins": 10,
    "totalCount": 2,
    "completedCount": 1,
    "timestamp": 1729757923456,
    "timezone": "Asia/Shanghai"
  }
  ```
- **成功响应:**
  ```json
  {
    "success": true,
    "message": "ok",
    "data": {
      "userId": 55,
      "orderId": "ORD...",
      "coins": 10,
      "newBalance": 150
    }
  }
  ```

## 🔍 **故障排查指南**

### 问题 1: 仍然返回 404

**检查:**

1. film_api 是否正在运行？
   ```bash
   netstat -ano | findstr ":4000"
   ```
2. 回调 URL 是否正确？
   ```sql
   SELECT callback_url FROM apps WHERE id = 3;
   ```
3. server 是否已重启？

**解决:** 确保 film_api 运行在端口 4000，并重启 server 服务。

### 问题 2: 回调返回其他错误

**检查:**

1. film_api 控制台日志
2. 数据库连接是否正常
3. 参数格式是否正确

### 问题 3: 回调成功但任务未完成

**检查:**

1. film_api 是否正确更新了金币
2. 是否返回了 `success: true, message: "ok"`
3. 查看 `task_callback_records` 表

## 📝 **相关文件**

### 新增工具脚本

1. **`server/check_callback_config.js`** - 检查回调配置
2. **`server/fix_callback_url.js`** - 修复回调 URL

### 相关代码文件

1. **`server/src/services/taskToken.service.ts`** - 回调调用逻辑
2. **`film_api/routes/index.js`** - 回调接口实现
3. **`film_api/app.js`** - 服务端口配置

### 数据库表

1. **`apps`** - 存储回调 URL 配置
2. **`reward_callbacks`** - 存储回调执行记录

## 🎉 **总结**

**问题:** 数据库中配置的回调 URL 错误（端口 8080 + 错误路径），导致积分墙后端调用不存在的接口，返回 404 错误。

**解决:** 将 `callback_url` 从 `http://localhost:8080/api/client/reward-callback` 更新为 `http://localhost:4000/api/task/callback`。

**预防:**

1. 在初始化数据库时确保 URL 配置正确
2. 添加配置验证脚本定期检查
3. 在文档中明确记录正确的配置

现在回调应该能正常工作了！🚀
