/**
 * 场景 API 测试脚本
 * 测试客户端场景配置 API（核心功能）
 */

const http = require('http');

const baseUrl = 'localhost';
const port = 3000;

// 测试场景代码列表
const sceneCodes = [
  'app_launch',
  'main_menu',
  'after_level',
  'store',
  'settings',
  'before_exit'
];

/**
 * 发送 HTTP GET 请求
 */
function httpGet(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: baseUrl,
      port: port,
      path: path,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: jsonData
          });
        } catch (e) {
          reject(new Error(`解析 JSON 失败: ${e.message}\n响应内容: ${data}`));
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    req.end();
  });
}

/**
 * 测试单个场景配置
 */
async function testSceneConfig(sceneCode, appId = 1) {
  const path = `/api/client/scenes/${sceneCode}/config?appId=${appId}`;
  
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📍 测试场景: ${sceneCode}`);
  console.log(`🔗 请求路径: ${path}`);
  console.log(`${'='.repeat(60)}`);

  try {
    const response = await httpGet(path);
    
    console.log(`✅ HTTP 状态码: ${response.statusCode}`);
    
    if (response.statusCode === 200) {
      const { code, message, data } = response.data;
      
      console.log(`✅ 响应码: ${code}`);
      console.log(`✅ 消息: ${message}`);
      
      if (data) {
        console.log(`\n📦 场景信息:`);
        console.log(`   - ID: ${data.scene?.id}`);
        console.log(`   - 代码: ${data.scene?.code}`);
        console.log(`   - 名称: ${data.scene?.name}`);
        console.log(`   - 展示类型: ${data.scene?.displayType}`);
        console.log(`   - 优先级: ${data.scene?.priority}`);
        console.log(`   - 状态: ${data.scene?.status}`);
        
        if (data.offerwallConfig) {
          console.log(`\n🎨 积分墙配置:`);
          console.log(`   - ID: ${data.offerwallConfig.id}`);
          console.log(`   - 名称: ${data.offerwallConfig.name || '未命名'}`);
          console.log(`   - 平台: ${data.offerwallConfig.platform || 'N/A'}`);
        } else {
          console.log(`\n⚠️  未找到积分墙配置`);
        }
        
        if (data.tasks && data.tasks.length > 0) {
          console.log(`\n📋 任务列表 (${data.tasks.length} 个):`);
          data.tasks.forEach((task, index) => {
            console.log(`   ${index + 1}. [${task.taskId}] ${task.task?.title || 'N/A'}`);
            console.log(`      - 优先级: ${task.priority}, 位置: ${task.position || 'N/A'}, 权重: ${task.weight || 'N/A'}`);
            console.log(`      - 奖励积分: ${task.task?.rewardPoints || 0}`);
          });
        } else {
          console.log(`\n⚠️  该场景暂无任务`);
        }
      } else {
        console.log(`⚠️  响应数据为空`);
      }
    } else {
      console.log(`❌ 请求失败: ${JSON.stringify(response.data, null, 2)}`);
    }
    
    return response;
  } catch (error) {
    console.log(`❌ 请求错误: ${error.message}`);
    throw error;
  }
}

/**
 * 测试所有预置场景
 */
async function testAllScenes() {
  console.log('\n');
  console.log('🚀 开始测试所有场景配置 API...');
  console.log(`🎯 应用 ID: 1`);
  
  const results = {
    success: 0,
    failed: 0,
    errors: []
  };

  for (const sceneCode of sceneCodes) {
    try {
      const response = await testSceneConfig(sceneCode);
      if (response.statusCode === 200) {
        results.success++;
      } else {
        results.failed++;
        results.errors.push({ sceneCode, error: '状态码非 200' });
      }
    } catch (error) {
      results.failed++;
      results.errors.push({ sceneCode, error: error.message });
    }
  }

  // 输出测试总结
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📊 测试总结`);
  console.log(`${'='.repeat(60)}`);
  console.log(`✅ 成功: ${results.success}/${sceneCodes.length}`);
  console.log(`❌ 失败: ${results.failed}/${sceneCodes.length}`);
  
  if (results.errors.length > 0) {
    console.log(`\n❌ 错误详情:`);
    results.errors.forEach((err, index) => {
      console.log(`   ${index + 1}. ${err.sceneCode}: ${err.error}`);
    });
  }
  
  console.log(`\n✨ 测试完成!\n`);
}

// 执行测试
testAllScenes().catch(error => {
  console.error('测试过程发生未捕获的错误:', error);
  process.exit(1);
});
