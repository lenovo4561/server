# 401 认证失败 - 关键发现

## 🔍 问题确认

经过测试，发现即使使用**新获取的 Token**，`/api/statistics/popular-tasks` 接口仍然返回 401：

```
POST /api/auth/login → 200 成功，获取 Token
GET /api/statistics/popular-tasks → 401 认证失败
```

## 💡 关键线索

### 已排除的原因
1. ❌ Token 过期 - 使用新获取的 Token 仍然失败
2. ❌ 后端服务未运行 - 登录接口正常工作
3. ❌ API 路径错误 - 路径正确

### 可能的原因
1. **认证中间件异常** ⭐⭐⭐⭐⭐
   - Token 验证过程抛出异常
   - JWT 解析失败
   - 数据库查询失败

2. **用户状态异常** ⭐⭐⭐⭐
   - 用户 `status != 1`
   - 用户被禁用

3. **中间件顺序问题** ⭐⭐⭐
   - expressToKoa 适配器问题
   - ctx.state.user 未正确传递

## 🛠️ 已添加的调试日志

修改了 `server/src/middleware/auth.middleware.ts`，添加详细日志：

```typescript
console.log('========== Koa 认证中间件 ==========');
console.log('请求路径:', ctx.path);
console.log('请求方法:', ctx.method);
console.log('所有headers:', ctx.headers);
console.log('🔐 提取的Token:', token ? token.substring(0, 20) + '...' : 'null');
console.log('✅ Token解析成功:', { id: decoded.id, username: decoded.username });
console.log('👤 用户查询结果:', user);
console.log('ctx.state.user已设置:', { id: ctx.state.user.id, username: ctx.state.user.username });
```

## 📋 下一步操作

### ⚠️ 重要：必须查看后端控制台日志

**问题**：后端服务可能在后台运行，无法看到 console.log 输出

**解决方案**：

#### 方案 1: 重启后端服务（推荐）
```powershell
# 1. 停止所有 node 进程
Stop-Process -Name node -Force

# 2. 进入server目录
cd d:\Desktop\jifen\server

# 3. 启动开发服务（会显示日志）
npm run dev
```

#### 方案 2: 查找后端进程并查看日志
```powershell
# 查找后端进程
Get-Process -Name node | Where-Object {$_.Path -like "*server*"}

# 如果使用 pm2 管理
pm2 logs

# 如果使用其他方式
# 需要找到启动命令的终端窗口
```

#### 方案 3: 添加文件日志
修改 `server/src/middleware/auth.middleware.ts`，添加文件日志：

```typescript
import fs from 'fs';
const logFile = 'auth-debug.log';

// 在认证中间件开始处添加
fs.appendFileSync(logFile, `\n========== ${new Date().toISOString()} ==========\n`);
fs.appendFileSync(logFile, `Path: ${ctx.path}\n`);
fs.appendFileSync(logFile, `Token: ${token}\n`);
```

### 测试步骤

1. **重启后端服务**：
   ```powershell
   cd d:\Desktop\jifen\server
   npm run dev
   ```

2. **重新测试接口**：
   ```powershell
   # 登录
   $body = @{ username = 'admin'; password = '123456' } | ConvertTo-Json
   $login = Invoke-RestMethod -Uri 'http://localhost:3000/api/auth/login' -Method Post -Body $body -ContentType 'application/json'
   $token = $login.data.token
   
   # 测试接口
   $headers = @{Authorization="Bearer $token"}
   Invoke-RestMethod -Uri 'http://localhost:3000/api/statistics/popular-tasks' -Method Get -Headers $headers
   ```

3. **查看后端控制台输出**，应该看到：
   ```
   ========== Koa 认证中间件 ==========
   请求路径: /api/statistics/popular-tasks
   请求方法: GET
   所有headers: { ... }
   🔐 提取的Token: eyJhbGciOiJIUzI1NiIs...
   开始验证Token...
   ✅ Token解析成功: { id: 3, username: 'admin' }
   开始查询用户信息, userId: 3
   👤 用户查询结果: { id: 3, username: 'admin', status: 1, auditStatus: 2 }
   ✅ 认证通过，设置ctx.state.user
   ctx.state.user已设置: { id: 3, username: 'admin' }
   调用next()继续处理请求...
   ```

4. **根据日志输出判断问题**：
   - 如果没有任何日志 → 请求没有到达认证中间件
   - 如果有 "未提供认证令牌" → Token 未正确传递
   - 如果有 "Token解析失败" → JWT 验证问题
   - 如果有 "用户不存在或已被禁用" → 数据库问题
   - 如果有 "认证异常" → 查看异常详情

## 🎯 最可能的问题

基于症状判断，最可能的问题是：

### 问题 1: JWT 验证失败 ⭐⭐⭐⭐⭐

**可能原因**：
- JWT_SECRET 配置不一致
- Token 格式错误
- 时间戳问题

**验证方法**：
```powershell
# 解析 Token（使用 jwt.io 或命令行工具）
$token = "eyJhbGciOiJIUzI1NiIs..."
[System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String($token.Split('.')[1]))
```

**检查**：
```typescript
// server/src/config/index.ts
export default {
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key'
}
```

确保 `.env` 文件中的 `JWT_SECRET` 与登录时使用的一致。

### 问题 2: 数据库连接问题 ⭐⭐⭐⭐

**症状**：
- 登录成功（可能使用缓存）
- 认证失败（需要查询数据库）

**验证**：
```sql
-- 直接查询数据库
SELECT id, username, status, auditStatus 
FROM users 
WHERE id = 3;
```

**预期结果**：
```
id: 3
username: admin
status: 1
auditStatus: 2
```

### 问题 3: 异常被捕获但未正确记录 ⭐⭐⭐

**现象**：
- try-catch 捕获了异常
- 只返回通用错误消息
- 没有详细的错误信息

**解决**：
已在 catch 块中添加详细日志：
```typescript
catch (error) {
  console.log('错误类型:', (error as Error).name);
  console.log('错误信息:', (error as Error).message);
  console.log('错误堆栈:', (error as Error).stack);
}
```

## 🚨 紧急排查命令

如果后端服务正在运行但看不到日志，执行以下命令：

```powershell
# 1. 查找所有 node 进程
Get-Process -Name node | Select-Object Id, ProcessName, StartTime, Path

# 2. 停止所有 node 进程
Stop-Process -Name node -Force

# 3. 确认已停止
Get-Process -Name node -ErrorAction SilentlyContinue

# 4. 重新启动后端（在新终端中）
cd d:\Desktop\jifen\server
npm run dev

# 5. 在另一个终端中测试
cd d:\Desktop\jifen\server
# 运行测试命令（见上文）
```

## 📊 检查清单

在查看日志之前，确认以下信息：

- [ ] 后端服务正在运行
- [ ] 可以看到后端控制台输出
- [ ] 登录接口正常工作（能获取 Token）
- [ ] 数据库连接正常
- [ ] 用户 status = 1
- [ ] JWT_SECRET 配置正确
- [ ] 没有其他 node 进程干扰

## 🎉 预期的正常日志

如果一切正常，应该看到：

```
========== Koa 认证中间件 ==========
请求路径: /api/statistics/popular-tasks
请求方法: GET
所有headers: {
  host: 'localhost:3000',
  authorization: 'Bearer eyJhbGciOiJIUzI1NiIs...',
  ...
}
🔐 提取的Token: eyJhbGciOiJIUzI1NiIs...
开始验证Token...
✅ Token解析成功: { id: 3, username: 'admin' }
Token payload: { id: 3, username: 'admin', iat: 1760849294, exp: 1761454094 }
开始查询用户信息, userId: 3
👤 用户查询结果: {
  id: 3,
  username: 'admin',
  status: 1,
  auditStatus: 2
}
✅ 认证通过，设置ctx.state.user
ctx.state.user已设置: { id: 3, username: 'admin' }
调用next()继续处理请求...
请求处理完成，返回状态: 200
```

## 📝 总结

**当前状态**：
- ✅ 添加了详细的调试日志
- ✅ 确认 Token 可以获取
- ✅ 确认登录接口正常
- ❌ 认证接口返回 401
- ⏳ 需要查看后端日志确定具体原因

**下一步**：
1. **必须重启后端服务并查看日志**
2. 根据日志输出判断问题
3. 提供日志输出以便进一步诊断

**如果看到日志后仍无法解决，请提供**：
1. 完整的后端控制台输出
2. Token 的完整内容
3. 数据库中用户表的查询结果
4. .env 文件中的 JWT_SECRET 配置（脱敏处理）
