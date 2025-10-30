# 签名验证失败问题解决方案

## 问题描述

server 服务端调用 film_api 服务端的任务完成回调接口时，出现签名验证失败错误：

```
签名验证失败：无效的 channel
```

## 问题根本原因

### 1. 回调 URL 配置错误

**Server 端配置：**

```
callback_url: http://localhost:8080/api/client/reward-callback
```

**Film_api 实际路由：**

```
POST /api/task/callback
```

**问题：** URL 路径不匹配！Server 发送请求到错误的 URL，导致请求根本没有到达 film_api 的回调处理器。

### 2. 配置文件对比

#### Server 端配置（apps 表）

文件：`server/create_apps_table.sql`

```sql
INSERT INTO `apps` (`app_key`, `app_secret`, `app_name`, `callback_url`, `status`)
VALUES (
  'CS001',
  '804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512',
  '测试产品',
  'http://localhost:8080/api/client/reward-callback',  -- ❌ 错误的URL
  1
);
```

#### Film_api 端配置

文件：`film_api/config/app-config.js`

```javascript
module.exports = {
  apps: {
    CS001: "804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512", // ✅ 密钥正确
  },
};
```

文件：`film_api/routes/index.js`

```javascript
router.post("/api/task/callback", (req, res) => {
  // ✅ 实际路由
  // 处理回调请求
  const { verifyCallbackSignature } = require("../utils/signature");
  const verifyResult = verifyCallbackSignature(req.body);
  // ...
});
```

### 3. 签名验证流程

**Server 端（发送方）：**

1. 从 apps 表读取配置：app_key=CS001, app_secret=...
2. 准备回调参数：{ channel: 'CS001', userId, taskId, orderId, coins, time, ... }
3. 生成签名：`md5(参数字符串 + app_secret)`
4. 发送 POST 请求到 `callback_url`

**Film_api 端（接收方）：**

1. 接收 POST /api/task/callback 请求
2. 提取参数中的 `channel` 字段
3. 使用 `channel` 从 `app-config.js` 查找对应的 `app_secret`
4. 如果 `channel` 不存在，返回 "无效的 channel"
5. 使用查到的密钥验证签名

## 解决方案

### 步骤 1：诊断当前配置

运行诊断脚本检查配置：

```bash
mysql -u root -p jifen < server/diagnose_callback_issue.sql
```

预期输出会显示当前配置的问题。

### 步骤 2：修复回调 URL

执行修复 SQL 脚本：

```bash
mysql -u root -p jifen < server/fix_callback_url.sql
```

或手动执行：

```sql
UPDATE `apps`
SET `callback_url` = 'http://localhost:8080/api/task/callback',
    `updated_at` = NOW()
WHERE `app_key` = 'CS001';
```

### 步骤 3：验证修复

重新运行诊断脚本，确认以下配置正确：

| 配置项       | 期望值                                    | 说明                         |
| ------------ | ----------------------------------------- | ---------------------------- |
| app_key      | `CS001`                                   | 必须与 film_api 配置一致     |
| app_secret   | `804c73...d2512`                          | 64 位十六进制字符串          |
| callback_url | `http://localhost:8080/api/task/callback` | 必须与 film_api 实际路由一致 |
| status       | `1`                                       | 启用状态                     |

### 步骤 4：重启服务

修改配置后，建议重启 server 服务：

```bash
cd server
npm run dev  # 或 npm start
```

Film_api 无需重启（配置未变动）。

### 步骤 5：测试回调

触发一次任务完成，观察日志：

**Server 端日志（预期输出）：**

```
[TaskToken] 🔔 开始调用客户端回调接口: http://localhost:8080/api/task/callback
[TaskToken] 回调参数（含签名）: { channel: 'CS001', userId: '123', ... }
[TaskToken] ✅ 客户端回调成功
```

**Film_api 端日志（预期输出）：**

```
========== 收到任务完成回调 ==========
请求时间: 2024-01-XX...
✅ 签名验证通过
[回调] 用户ID规范化: 123 -> 123
[回调] Channel: CS001
✅ 回调处理成功!
```

## 常见错误及排查

### 错误 1：无效的 channel

**原因：** film_api 的 `app-config.js` 中没有配置该 channel
**解决：** 确认 server 的 `app_key` 与 film_api 的配置一致

### 错误 2：签名验证失败：签名不匹配

**原因：** 密钥不一致或签名算法错误
**解决：** 确认 server 的 `app_secret` 与 film_api 的密钥完全一致

### 错误 3：连接超时或 404

**原因：** 回调 URL 错误或 film_api 服务未启动
**解决：**

1. 检查 callback_url 配置
2. 确认 film_api 在 8080 端口正常运行
3. 测试访问：`curl -X POST http://localhost:8080/api/task/callback`

## 配置文件总结

### Server 端必须配置

- 文件：数据库 `apps` 表
- 字段：
  - `app_key`: `CS001`
  - `app_secret`: `804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512`
  - `callback_url`: `http://localhost:8080/api/task/callback`

### Film_api 端必须配置

- 文件：`film_api/config/app-config.js`
- 内容：
  ```javascript
  {
    apps: {
      CS001: "804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512";
    }
  }
  ```

### 签名算法（两端必须一致）

```javascript
// 1. 参数字典序排列（排除 sign 字段）
const keys = Object.keys(params)
  .filter((key) => key !== "sign")
  .sort();
const signString = keys.map((key) => `${key}=${params[key]}`).join("&");

// 2. 拼接密钥并 MD5
const sign = md5(signString + appSecret);
```

## 验证清单

- [ ] Server apps 表中的 app_key 为 `CS001`
- [ ] Server apps 表中的 app_secret 正确
- [ ] Server apps 表中的 callback_url 为 `http://localhost:8080/api/task/callback`
- [ ] Film_api app-config.js 中配置了 `CS001` 及对应密钥
- [ ] Film_api 路由 `/api/task/callback` 存在
- [ ] 两端密钥完全一致（64 位十六进制）
- [ ] Server 服务已重启
- [ ] Film_api 服务正常运行在 8080 端口
- [ ] 测试回调成功，日志无错误

## 后续优化建议

1. **环境变量管理：** 将 callback_url 配置到 .env 文件
2. **健康检查：** 添加回调 URL 的可用性检测
3. **重试机制：** 回调失败时自动重试
4. **监控告警：** 回调失败率超过阈值时发送告警
5. **日志收集：** 统一收集两端的回调日志便于排查

## 相关文件

- `server/create_apps_table.sql` - Apps 表创建和初始数据
- `server/fix_callback_url.sql` - 回调 URL 修复脚本
- `server/diagnose_callback_issue.sql` - 配置诊断脚本
- `server/src/services/taskToken.service.ts` - Server 回调发送逻辑
- `server/src/middleware/signature.middleware.ts` - Server 签名中间件
- `film_api/config/app-config.js` - Film_api 密钥配置
- `film_api/routes/index.js` - Film_api 回调接收路由
- `film_api/utils/signature.js` - Film_api 签名验证工具

## 问题解决时间

2024-XX-XX（请记录实际修复时间）
