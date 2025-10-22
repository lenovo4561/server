# 场景管理功能使用说明

## 📖 功能介绍

场景管理系统允许您为不同的应用场景配置不同的任务列表,实现精细化的任务推荐。

### 核心概念

1. **场景 (Scene)** - 应用中的特定时刻或位置
   - 例如: 应用启动、主菜单、关卡结束等
   
2. **场景-任务关联** - 定义哪些任务在哪个场景中展示
   - 每个场景可以配置多个任务
   - 可以设置任务的优先级和位置
   
3. **客户端配置** - 移动端通过 API 获取场景配置
   - 根据场景代码和应用 ID 获取任务列表
   - 任务按优先级自动排序

---

## 🎯 使用场景

### 1. 应用启动场景 (app_launch)
**适用任务:**
- 每日签到
- 新手引导任务
- 限时活动任务

**配置建议:**
- 优先级高的任务放在前面
- 限制任务数量为 3-5 个
- 设置为每天一次触发

### 2. 关卡结束场景 (after_level)
**适用任务:**
- 观看广告获取奖励
- 分享到社交媒体
- 评价应用

**配置建议:**
- 快速完成的任务
- 高积分奖励
- 每次都触发

### 3. 商店场景 (store)
**适用任务:**
- 积分兑换
- 充值优惠
- 邀请好友

**配置建议:**
- 与消费相关的任务
- 高价值任务
- 嵌入式展示

---

## 🖥️ 管理后台操作指南

### 步骤 1: 创建场景

1. 进入 **积分墙管理 > 场景管理**
2. 点击 **"新建场景"** 按钮
3. 填写场景信息:

```
所属应用: [选择应用]
场景代码: level_complete (建议使用小写字母和下划线)
场景名称: 关卡完成场景
场景描述: 用户完成游戏关卡时触发
触发条件: 用户完成关卡时
触发频率: 每次都触发 / 仅触发一次 / 每天一次
展示类型: 弹窗 / 嵌入式 / 全屏
优先级: 100 (数值越大优先级越高)
状态: 激活
配置信息: {"showCloseButton": true, "autoClose": false, "closeDelay": 5000}
```

4. 点击 **"确定"** 保存

### 步骤 2: 配置场景任务

1. 在场景列表中找到刚创建的场景
2. 点击 **"配置任务"** 按钮
3. 在弹出的对话框中:
   - **选择任务**: 从下拉列表中选择要添加的任务
   - **设置优先级**: 100 (数值越大越靠前)
   - **设置位置**: 1 (手动指定位置)
   - **设置权重**: 10 (用于随机算法,暂未使用)
4. 点击 **"添加"**
5. 重复步骤 3-4 添加更多任务

### 步骤 3: 调整任务顺序

在任务配置对话框中,直接修改任务的优先级和位置:
- **优先级高 + 位置小** = 排在最前面
- **优先级相同** = 按位置排序
- **位置为空** = 排在最后

修改后会自动保存。

### 步骤 4: 启用/停用场景

在场景列表中,点击状态开关即可启用或停用场景。

---

## 📱 移动端集成

### API 端点

```
GET /api/client/scenes/{sceneCode}/config?appId={appId}&platform={platform}
```

### 参数说明

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| sceneCode | string | 是 | 场景代码 (如: app_launch) |
| appId | number | 是 | 应用ID |
| platform | string | 否 | 平台 (ios/android) |

### 请求示例

```javascript
// iOS 端
const response = await fetch(
  'https://api.example.com/api/client/scenes/app_launch/config?appId=1&platform=ios'
)

// Android 端
const response = await fetch(
  'https://api.example.com/api/client/scenes/app_launch/config?appId=1&platform=android'
)
```

### 响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "scene": {
      "id": 1,
      "code": "app_launch",
      "name": "应用启动场景",
      "description": "用户启动应用时展示积分墙",
      "triggerFrequency": "daily",
      "displayType": "popup",
      "priority": 500,
      "status": "active",
      "config": {
        "showCloseButton": true,
        "autoClose": false,
        "closeDelay": 5000
      }
    },
    "offerwallConfig": {
      "id": 1,
      "name": "默认积分墙",
      "platform": "ios",
      "uiConfig": {
        "theme": "light",
        "primaryColor": "#FF6B6B",
        "backgroundColor": "#FFFFFF",
        "titleText": "完成任务赚积分",
        "headerHeight": 60,
        "taskItemHeight": 100
      }
    },
    "tasks": [
      {
        "relationId": 1,
        "sceneId": 1,
        "taskId": 1,
        "priority": 100,
        "position": 1,
        "weight": 10,
        "task": {
          "id": 1,
          "title": "每日签到",
          "description": "每天登录应用签到",
          "icon": "https://example.com/icon.png",
          "rewardPoints": 10,
          "taskTypeId": 1
        }
      },
      {
        "relationId": 2,
        "sceneId": 1,
        "taskId": 2,
        "priority": 90,
        "position": 2,
        "weight": 8,
        "task": {
          "id": 2,
          "title": "观看广告",
          "description": "观看15秒广告视频",
          "icon": "https://example.com/icon2.png",
          "rewardPoints": 20,
          "taskTypeId": 2
        }
      }
    ]
  }
}
```

### 客户端实现示例 (JavaScript)

```javascript
class OfferwallSceneManager {
  constructor(apiBaseUrl, appId) {
    this.apiBaseUrl = apiBaseUrl
    this.appId = appId
  }

  /**
   * 获取场景配置
   */
  async getSceneConfig(sceneCode, platform = 'ios') {
    try {
      const url = `${this.apiBaseUrl}/api/client/scenes/${sceneCode}/config?appId=${this.appId}&platform=${platform}`
      const response = await fetch(url)
      const result = await response.json()
      
      if (result.code === 200) {
        return result.data
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.error('获取场景配置失败:', error)
      return null
    }
  }

  /**
   * 展示积分墙
   */
  async showOfferwall(sceneCode) {
    const config = await this.getSceneConfig(sceneCode)
    if (!config) return

    const { scene, offerwallConfig, tasks } = config

    // 根据展示类型决定如何展示
    switch (scene.displayType) {
      case 'popup':
        this.showPopup(offerwallConfig, tasks)
        break
      case 'embedded':
        this.showEmbedded(offerwallConfig, tasks)
        break
      case 'fullscreen':
        this.showFullscreen(offerwallConfig, tasks)
        break
    }

    // 记录场景展示
    this.recordSceneView(scene.id)
  }

  showPopup(offerwallConfig, tasks) {
    // 创建弹窗UI
    const popup = document.createElement('div')
    popup.className = 'offerwall-popup'
    popup.style.backgroundColor = offerwallConfig.uiConfig.backgroundColor
    
    // 渲染任务列表
    tasks.forEach(taskItem => {
      const taskElement = this.createTaskElement(taskItem.task)
      popup.appendChild(taskElement)
    })
    
    document.body.appendChild(popup)
  }

  createTaskElement(task) {
    const element = document.createElement('div')
    element.innerHTML = `
      <img src="${task.icon}" />
      <h3>${task.title}</h3>
      <p>${task.description}</p>
      <span>+${task.rewardPoints} 积分</span>
    `
    return element
  }

  recordSceneView(sceneId) {
    // 发送统计数据
    // ...
  }
}

// 使用示例
const manager = new OfferwallSceneManager('https://api.example.com', 1)

// 应用启动时展示
manager.showOfferwall('app_launch')

// 关卡结束时展示
manager.showOfferwall('after_level')
```

---

## 🔧 高级配置

### 任务排序规则

任务按以下优先级排序:
1. **position** (位置) - 升序,NULL 值排在最后
2. **priority** (优先级) - 降序
3. **id** (任务ID) - 升序

示例:
```
任务A: position=1, priority=100 → 第1个
任务B: position=1, priority=90  → 第2个
任务C: position=2, priority=100 → 第3个
任务D: position=null, priority=200 → 第4个
任务E: position=null, priority=100 → 第5个
```

### 场景配置 JSON

场景的 `config` 字段支持自定义 JSON 配置:

```json
{
  "showCloseButton": true,     // 是否显示关闭按钮
  "autoClose": false,          // 是否自动关闭
  "closeDelay": 5000,          // 自动关闭延迟(毫秒)
  "animation": "fade",         // 动画效果
  "backdrop": true,            // 是否显示背景遮罩
  "customStyles": {            // 自定义样式
    "borderRadius": "10px",
    "padding": "20px"
  }
}
```

### 触发频率说明

| 频率 | 说明 | 适用场景 |
|------|------|---------|
| always | 每次都触发 | 关卡结束、商店访问 |
| once | 仅触发一次 | 新手引导、首次登录 |
| daily | 每天一次 | 每日签到、日常任务 |

---

## 📊 数据分析建议

### 关键指标

1. **场景展示率** - 场景被触发的次数
2. **任务点击率** - 任务被点击的比例
3. **任务完成率** - 任务完成的比例
4. **场景转化率** - 从场景展示到任务完成的转化率

### 优化建议

1. **A/B 测试** - 测试不同的任务组合
2. **动态调整** - 根据数据调整任务优先级
3. **个性化推荐** - 基于用户行为推荐任务
4. **限流控制** - 避免过度打扰用户

---

## ❓ 常见问题

### Q1: 如何批量添加任务到场景?

A: 在任务配置对话框中,可以逐个添加任务。未来版本将支持批量导入。

### Q2: 可以为同一个任务设置不同的优先级吗?

A: 可以。同一个任务可以出现在多个场景中,并且在每个场景中有不同的优先级。

### Q3: 场景代码可以重复吗?

A: 不可以。在同一个应用下,场景代码必须唯一。

### Q4: 如何隐藏某个场景?

A: 将场景状态切换为"停用"即可。停用的场景不会在客户端展示。

### Q5: 客户端 API 需要认证吗?

A: 不需要。客户端 API (`/api/client/scenes/:code/config`) 是公开的,无需认证。

---

## 📞 技术支持

如有问题,请参考:
- 📖 完整测试指南: `SCENE_TESTING_GUIDE.md`
- 📝 实现总结: `SCENE_IMPLEMENTATION_SUMMARY.md`
- 🚀 快速启动: `QUICKSTART.md`

---

**祝您使用愉快! 🎉**
