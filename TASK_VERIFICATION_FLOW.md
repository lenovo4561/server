# 任务完成验证流程实现总结

## 📋 功能概述

实现了用户从 H5 页面返回 APP 后自动验证任务完成的功能，包括：

1. 客户端自动检测用户返回
2. 向后端发送验证请求（携带 token）
3. 后端对比时间戳（需 ≥15 秒）判定是否完成
4. 返回完整的奖励数据
5. Token 使用后从 Redis 中删除

## 🔄 完整流程

```
1. 用户点击"去完成"按钮
   ├─ 前端调用 generateTaskToken(taskId)
   ├─ 后端生成 token = md5(userId=xxx&task_id=xxx&time=xxx&app_secret=xxx)
   ├─ Token存储到Redis，设置5分钟过期
   └─ 返回 { token, timestamp, taskId }

2. 前端保存token并跳转
   ├─ localStorage.setItem('currentTaskToken', token)
   ├─ localStorage.setItem('currentTaskId', taskId)
   └─ window.location.href = task.jumpUrl

3. 用户在H5完成任务（阅读文章等）

4. 用户返回APP
   ├─ 触发 visibilitychange 事件
   ├─ 检测到页面可见 (!document.hidden)
   └─ 自动调用 verifyTaskCompletion()

5. 前端发送验证请求
   ├─ 调用 verifyTaskComplete(token)
   ├─ 自动添加签名（userId, channel, time, sign）
   └─ 发送到 POST /api/offerwall/tasks/verify-complete

6. 后端验证token
   ├─ 从Redis获取token数据
   ├─ 验证userId是否匹配
   ├─ 计算时间差 = (当前时间 - token时间戳) / 1000
   ├─ 判断: 15秒 ≤ 时间差 ≤ 300秒
   └─ 验证通过 → 执行奖励发放

7. 后端发放奖励（事务）
   ├─ 获取任务信息
   ├─ 检查任务次数限制
   ├─ 生成 orderId 和 rewardId
   ├─ 更新用户任务记录
   ├─ 更新用户金币
   ├─ 记录积分变动日志
   ├─ 更新任务统计
   ├─ 提交事务
   └─ 删除Redis中的token

8. 前端处理响应
   ├─ 显示奖励提示: "恭喜完成任务！获得 XX 金币"
   ├─ 清除localStorage中的token
   ├─ 刷新用户金币余额
   └─ 刷新任务列表
```

## 💻 客户端实现

### 文件：`film/src/pages/My/children/TaskCenter.vue`

#### 1. 导入 API

```javascript
import {
  generateTaskToken, // 生成token
  verifyTaskComplete, // 验证完成
} from "@/api/offerwall";
```

#### 2. 生命周期钩子

```javascript
mounted() {
  // 监听页面可见性变化
  document.addEventListener('visibilitychange', this.handleVisibilityChange);

  // 检查是否有待验证的任务
  this.checkPendingTask();
},

beforeDestroy() {
  // 移除监听器
  document.removeEventListener('visibilitychange', this.handleVisibilityChange);
}
```

#### 3. 核心方法

**handleTaskClick(task)** - 点击任务

```javascript
// 1. 生成token
const res = await generateTaskToken(task.id);

// 2. 保存token
localStorage.setItem("currentTaskToken", token);
localStorage.setItem("currentTaskId", task.id);

// 3. 跳转H5
window.location.href = task.jumpUrl;
```

**handleVisibilityChange()** - 检测返回

```javascript
if (!document.hidden) {
  // 页面变为可见
  const token = localStorage.getItem("currentTaskToken");
  if (token) {
    // 自动验证任务完成
    this.verifyTaskCompletion();
  }
}
```

**verifyTaskCompletion()** - 验证完成

```javascript
// 1. 获取token
const token = localStorage.getItem("currentTaskToken");

// 2. 调用验证接口
const res = await verifyTaskComplete(token);

// 3. 处理成功
if (res.code === 200) {
  Toast({ message: `恭喜完成任务！获得 ${res.data.coins} 金币` });

  // 清除token
  localStorage.removeItem("currentTaskToken");
  localStorage.removeItem("currentTaskId");

  // 刷新数据
  this.loadUserPoints();
  this.loadWelfareTasks();
}
```

## 🖥️ 服务端实现

### 文件：`server/src/services/taskToken.service.ts`

#### 1. Token 存储（Redis/MemoryStore）

**MemoryStore（开发环境）**

```typescript
class MemoryStore {
  async setex(key: string, seconds: number, value: string);
  async get(key: string): Promise<string | null>;
  async del(key: string): Promise<void>;
}
```

**Redis（生产环境）**

```bash
# 环境变量配置
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=yourpassword
REDIS_DB=0
```

#### 2. 验证逻辑

**verifyAndCompleteTask(userId, token, appSecret)**

```typescript
// 1. 从Redis获取token数据
const tokenDataStr = await redis.get(`task_token:${token}`);
if (!tokenDataStr) throw new Error("Token无效或已过期");

// 2. 验证用户ID
if (tokenData.userId !== userId.toString()) {
  throw new Error("用户ID不匹配");
}

// 3. 计算时间差
const timeDiff = (Date.now() - tokenData.timestamp) / 1000;

// 4. 验证时间范围
if (timeDiff < 15) {
  throw new Error("任务未完成，请至少停留15秒");
}
if (timeDiff > 300) {
  throw new Error("Token已过期");
}

// 5. 数据库事务
await connection.beginTransaction();
try {
  // 更新任务记录
  // 更新用户金币
  // 记录积分日志
  // 更新任务统计
  await connection.commit();

  // 删除token
  await redis.del(redisKey);
} catch (error) {
  await connection.rollback();
  throw error;
}
```

#### 3. 返回数据结构

```typescript
interface TaskCompletionResult {
  userId: string; // 用户ID
  coins: number; // 获得的金币数
  taskId: string; // 任务ID
  orderId: string; // 订单ID (ORD开头)
  rewardId: string; // 奖励ID (RWD开头)
  totalCount: number; // 任务总次数
  completedCount: number; // 已完成次数
  timestamp: number; // 当前时间戳
}
```

**示例响应：**

```json
{
  "code": 200,
  "message": "任务完成，奖励已发放",
  "data": {
    "userId": "55",
    "coins": 100,
    "taskId": "1",
    "orderId": "ORD1730123456789abc123",
    "rewardId": "RWD1730123456789xyz456",
    "totalCount": 10,
    "completedCount": 1,
    "timestamp": 1730123456789
  }
}
```

## 🔐 安全机制

### 1. Token 验证

- ✅ Token 必须存在于 Redis 中
- ✅ UserId 必须匹配
- ✅ 时间差必须 ≥15 秒
- ✅ 时间差必须 ≤300 秒
- ✅ Token 使用后立即删除

### 2. 签名验证

- ✅ 所有请求必须包含有效签名
- ✅ 签名基于 app_key 和 app_secret
- ✅ 时间戳验证（±5 分钟）

### 3. 数据库事务

- ✅ 使用事务确保数据一致性
- ✅ 失败自动回滚
- ✅ 避免重复奖励

### 4. 任务限制

- ✅ 检查总次数限制
- ✅ 检查每日限制
- ✅ 检查任务状态

## 📊 数据库操作

### 涉及的表

1. **tasks** - 任务表

   - 查询任务信息和奖励金币

2. **user_task_records** - 用户任务记录

   - 更新完成次数
   - 记录完成时间

3. **user_points** - 用户金币

   - 增加用户金币余额

4. **points_logs** - 积分日志

   - 记录金币变动历史

5. **task_statistics** - 任务统计
   - 更新任务完成数量

## 🧪 测试步骤

### 1. 启动服务

```bash
# 启动后端
cd server
npm run dev

# 启动前端
cd film
npm run dev
```

### 2. 测试流程

1. 访问任务中心：`http://localhost:8080/#/taskcenter`
2. 点击任务的"去完成"按钮
3. 查看控制台日志：
   ```
   [TaskCenter] 生成token，任务ID: 1
   [TaskCenter] ✅ token生成成功: xxx
   [TaskCenter] 跳转到任务链接: http://...
   ```
4. 页面跳转到 H5（等待至少 15 秒）
5. 返回 APP（点击浏览器返回或切换标签页）
6. 查看控制台日志：
   ```
   [TaskCenter] 页面可见，检查待验证任务
   [TaskCenter] 开始验证任务完成
   [TaskCenter] ✅ 任务完成验证成功
   ```
7. 查看提示："恭喜完成任务！获得 XX 金币"

### 3. 验证数据

**检查 Redis/MemoryStore：**

- Token 生成后应该存在
- Token 验证后应该被删除

**检查数据库：**

```sql
-- 检查用户金币
SELECT * FROM user_points WHERE user_id = 55;

-- 检查任务记录
SELECT * FROM user_task_records WHERE user_id = 55 AND task_id = 1;

-- 检查积分日志
SELECT * FROM points_logs WHERE user_id = 55 ORDER BY created_at DESC LIMIT 5;

-- 检查任务统计
SELECT * FROM task_statistics WHERE task_id = 1;
```

## ⚠️ 注意事项

### 1. 时间验证

- 必须至少停留 15 秒才能通过验证
- Token 最长有效期 5 分钟
- 建议 H5 页面添加倒计时提示

### 2. Token 管理

- Token 一次性使用
- 使用后立即从 Redis 删除
- 避免重复提交

### 3. 错误处理

- Token 过期：清除 localStorage，提示用户重新开始
- 时间不足：提示"请至少停留 15 秒"
- 次数限制：提示"任务次数已达上限"

### 4. 用户体验

- 自动检测返回（无需手动点击）
- 显示明确的奖励信息
- 自动刷新金币和任务列表

## 🚀 生产环境部署

### 1. 安装 Redis

```bash
npm install ioredis
```

### 2. 配置环境变量

```bash
# .env
REDIS_HOST=your-redis-host
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
REDIS_DB=0
```

### 3. 重启服务

```bash
cd server
npm run dev  # 开发环境
# 或
npm run build && npm start  # 生产环境
```

## ✅ 实现检查清单

- ✅ 客户端生成 token 前添加签名
- ✅ 服务端生成 token（md5 格式）
- ✅ Token 存储到 Redis（5 分钟过期）
- ✅ 客户端监听页面可见性变化
- ✅ 用户返回时自动验证
- ✅ 服务端验证时间差 ≥15 秒
- ✅ 数据库事务处理奖励发放
- ✅ 返回完整数据（userId, coins, taskId, orderId, rewardId, totalCount, completedCount, timestamp）
- ✅ Token 使用后从 Redis 删除
- ✅ 客户端清除 localStorage
- ✅ 自动刷新用户数据

## 🎉 实现完成！

整个任务完成验证流程已经完全实现，包括：

- 前端自动检测用户返回
- Token 一次性使用机制
- 时间验证（≥15 秒）
- 完整的奖励数据返回
- Redis 存储管理
- 数据库事务安全

可以开始测试完整流程了！
