# 场景管理功能 - 快速启动

## 🚀 一键启动

### 1. 启动后端
```powershell
cd d:\Desktop\jifen\server
npm run dev
```
✅ 后端运行在: http://localhost:3000

### 2. 启动前端
```powershell
cd d:\Desktop\jifen\vue-admin-template
npm run dev
```
✅ 前端运行在: http://localhost:9528

### 3. 访问场景管理
1. 打开浏览器访问: http://localhost:9528
2. 登录管理后台
3. 左侧菜单: **积分墙管理 > 场景管理**

---

## ⚡ 快速测试

### 测试 1: 查看预置场景
进入场景管理页面,应该能看到 6 个预置场景:
- app_launch (应用启动)
- main_menu (主菜单)
- after_level (关卡结束)
- store (商店)
- settings (设置)
- before_exit (退出前)

### 测试 2: 配置场景任务
1. 选择任意场景,点击"配置任务"
2. 添加 2-3 个任务
3. 设置优先级和位置
4. 保存

### 测试 3: 客户端 API (⭐最重要)
**方法 1: 浏览器访问**
```
http://localhost:3000/api/client/scenes/app_launch/config?appId=1
```

**方法 2: 运行测试脚本**
```powershell
cd d:\Desktop\jifen\server
node test-scene-api.js
```

**预期结果:** 返回场景信息 + 积分墙配置 + 任务列表

---

## 📝 重要文件

| 文件 | 说明 |
|------|------|
| `SCENE_IMPLEMENTATION_SUMMARY.md` | 完成总结 |
| `SCENE_TESTING_GUIDE.md` | 详细测试指南 |
| `api-test-scenes.http` | HTTP 测试文件 |
| `test-scene-api.js` | 自动测试脚本 |

---

## 🎯 核心 API

### 客户端获取场景配置 (无需认证)
```
GET /api/client/scenes/:sceneCode/config?appId={appId}
```

**场景代码:**
- `app_launch` - 应用启动
- `main_menu` - 主菜单
- `after_level` - 关卡结束
- `store` - 商店
- `settings` - 设置
- `before_exit` - 退出前

**示例:**
```
GET /api/client/scenes/app_launch/config?appId=1
```

**返回:**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "scene": { /* 场景信息 */ },
    "offerwallConfig": { /* 积分墙UI配置 */ },
    "tasks": [ /* 任务列表(已排序) */ ]
  }
}
```

---

## ✅ 功能清单

- ✅ 场景列表查询
- ✅ 创建/编辑/删除场景
- ✅ 场景状态切换
- ✅ 场景任务配置
- ✅ 任务优先级调整
- ✅ 客户端场景配置 API
- ✅ 完整的测试文档

---

🎉 **场景管理功能已就绪,开始使用吧!**
