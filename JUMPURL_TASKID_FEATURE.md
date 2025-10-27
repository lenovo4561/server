# jumpUrl 自动追加 taskId 参数功能

## 📋 功能概述

在 vue-ele-temp 后台管理系统中编辑或新增任务时，后端会自动在 `jumpUrl` 字段中追加 `taskId` 参数，无需前端手动处理。

## 🎯 功能需求

### 场景 1：URL 无参数

- **输入**：`http://192.168.6.235:7000/detail.html`
- **输出**：`http://192.168.6.235:7000/detail.html?taskId=17`
- **规则**：用 `?` 追加参数

### 场景 2：URL 有参数

- **输入**：`http://192.168.6.235:7000/detail.html?channel=xxx`
- **输出**：`http://192.168.6.235:7000/detail.html?channel=xxx&taskId=17`
- **规则**：用 `&` 追加参数

### 场景 3：URL 已有 taskId

- **输入**：`http://192.168.6.235:7000/detail.html?taskId=99`
- **输出**：`http://192.168.6.235:7000/detail.html?taskId=17`
- **规则**：替换现有的 taskId 值

## 🔧 实现方式

### 1. 工具函数

在 `task.service.ts` 顶部添加：

```typescript
/**
 * 工具函数：为URL追加taskId参数
 * @param url 原始URL
 * @param taskId 任务ID
 * @returns 处理后的URL
 */
function appendTaskIdToUrl(
  url: string | null | undefined,
  taskId: number
): string | null {
  if (!url) return null;

  try {
    const urlObj = new URL(url);
    // 使用 URLSearchParams API 处理参数
    if (urlObj.search) {
      // 有参数，set 方法会自动替换或添加
      urlObj.searchParams.set("taskId", String(taskId));
    } else {
      // 无参数，append 方法添加新参数
      urlObj.searchParams.append("taskId", String(taskId));
    }
    return urlObj.toString();
  } catch (error) {
    // URL解析失败（如相对路径），手动拼接
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}taskId=${taskId}`;
  }
}
```

### 2. 创建任务 (createTask)

```typescript
async createTask(data: any) {
  const transaction = await sequelize.transaction();

  try {
    const taskData = {
      ...data,
      progress: 0,
      targetCount: data.targetCount || 1,
    };

    const task = await Task.create(taskData, { transaction });

    // 🆕 处理 jumpUrl，自动追加 taskId 参数
    if (task.jumpUrl) {
      const updatedJumpUrl = appendTaskIdToUrl(task.jumpUrl, task.id);
      if (updatedJumpUrl) {
        await task.update({ jumpUrl: updatedJumpUrl } as any, { transaction });
      }
    }

    // ... 里程碑处理

    await transaction.commit();
    return await this.getTaskById(task.id);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}
```

**执行流程**：

1. 创建任务记录（此时有 `task.id`）
2. 使用 `task.id` 处理 `jumpUrl`
3. 更新任务的 `jumpUrl` 字段
4. 提交事务

### 3. 更新任务 (updateTask)

```typescript
async updateTask(id: number, data: any) {
  const transaction = await sequelize.transaction();

  try {
    const task = await Task.findByPk(id);
    if (!task) throw new Error("任务不存在");

    const { progress, ...updateData } = data;

    // 🆕 如果更新了 jumpUrl，自动追加 taskId 参数
    if (updateData.jumpUrl) {
      updateData.jumpUrl = appendTaskIdToUrl(updateData.jumpUrl, id);
    }

    await task.update(updateData, { transaction });

    // ... 里程碑处理

    await transaction.commit();
    return await this.getTaskById(id);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}
```

**执行流程**：

1. 检查 `updateData` 中是否有 `jumpUrl`
2. 使用任务 `id` 处理 `jumpUrl`
3. 更新任务记录
4. 提交事务

## 🧪 测试用例

运行测试脚本：

```bash
cd server
node test_jumpurl.js
```

### 测试覆盖

| 场景           | 输入 URL                            | 任务 ID | 期望输出                                    |
| -------------- | ----------------------------------- | ------- | ------------------------------------------- |
| 无参数         | `http://example.com/page`           | 17      | `http://example.com/page?taskId=17`         |
| 有参数         | `http://example.com/page?a=1`       | 17      | `http://example.com/page?a=1&taskId=17`     |
| 多参数         | `http://example.com/page?a=1&b=2`   | 17      | `http://example.com/page?a=1&b=2&taskId=17` |
| 已有 taskId    | `http://example.com/page?taskId=99` | 17      | `http://example.com/page?taskId=17`         |
| HTTPS          | `https://example.com/page`          | 25      | `https://example.com/page?taskId=25`        |
| 带端口         | `http://localhost:8080/app?id=1`    | 30      | `http://localhost:8080/app?id=1&taskId=30`  |
| 相对路径       | `/detail.html`                      | 17      | `/detail.html?taskId=17`                    |
| 相对路径有参数 | `/detail.html?channel=test`         | 17      | `/detail.html?channel=test&taskId=17`       |

所有测试通过 ✅

## 📝 使用说明

### 前端（vue-ele-temp）

创建或编辑任务时，只需正常填写 `jumpUrl` 字段即可：

```javascript
// 创建任务
const taskData = {
  name: "任务名称",
  jumpUrl: "http://192.168.6.235:7000/detail.html", // 正常填写
  // ... 其他字段
};

await createTask(taskData);
```

### 后端自动处理

后端接收到数据后，自动处理：

1. **创建任务**：

   - 接收：`jumpUrl: "http://192.168.6.235:7000/detail.html"`
   - 存储：`jumpUrl: "http://192.168.6.235:7000/detail.html?taskId=17"`

2. **更新任务**：
   - 接收：`jumpUrl: "http://192.168.6.235:7000/detail.html?channel=xxx"`
   - 存储：`jumpUrl: "http://192.168.6.235:7000/detail.html?channel=xxx&taskId=17"`

### 客户端使用

客户端直接使用数据库中的 `jumpUrl`，已包含 `taskId` 参数：

```javascript
// 从 API 获取任务
const task = await getTaskById(17);

// jumpUrl 已包含 taskId
console.log(task.jumpUrl);
// 输出: http://192.168.6.235:7000/detail.html?taskId=17

// 直接跳转
window.location.href = task.jumpUrl;
```

## ✨ 优势

1. **自动化**：无需前端手动拼接参数
2. **一致性**：确保所有 jumpUrl 都包含 taskId
3. **防错**：避免前端忘记添加参数
4. **灵活性**：支持各种 URL 格式
5. **安全性**：在事务中处理，保证数据一致性

## 🔍 注意事项

1. **taskId 来源**：

   - 创建任务：使用 `task.id`（创建后生成）
   - 更新任务：使用传入的 `id` 参数

2. **URL 格式**：

   - 支持完整 URL：`http://`, `https://`
   - 支持相对路径：`/detail.html`
   - 自动处理已有参数的情况

3. **参数替换**：

   - 如果 URL 已包含 `taskId` 参数，会被新值替换
   - 使用 `URLSearchParams.set()` 方法实现

4. **错误处理**：
   - URL 解析失败时，使用手动拼接兜底
   - jumpUrl 为空时，返回 null

## 🚀 部署步骤

1. ✅ 代码已修改：`server/src/services/task.service.ts`
2. ✅ 测试已通过：`node test_jumpurl.js`
3. ⏳ 重启服务器：nodemon 会自动检测文件变化并重启
4. ✅ 功能生效：创建/编辑任务时自动追加 taskId

## 📊 影响范围

- **修改文件**：`server/src/services/task.service.ts`
- **影响接口**：
  - `POST /api/tasks` - 创建任务
  - `PUT /api/tasks/:id` - 更新任务
- **前端影响**：无需修改，透明处理

## ✅ 完成标志

- ✅ 工具函数实现
- ✅ createTask 集成
- ✅ updateTask 集成
- ✅ 单元测试通过
- ✅ TypeScript 编译无错误
- ✅ 功能文档完成

现在创建或编辑任务时，jumpUrl 会自动包含 taskId 参数！🎉
