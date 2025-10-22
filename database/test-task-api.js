const Task = require('../src/models/task.model.ts').default;

async function testTaskAPI() {
  console.log('🔍 测试任务 API 返回的字段格式...\n');

  try {
    // 查询一条有 jump_url 的任务
    const task = await Task.findOne({
      where: {
        id: 14  // 我们知道这条任务有 jump_url
      },
      raw: false  // 返回模型实例
    });

    if (!task) {
      console.log('❌ 未找到任务 ID=14');
      return;
    }

    console.log('📝 Sequelize 模型实例 (task):');
    console.log('  - task.jumpUrl:', task.jumpUrl);
    console.log('  - task.jump_url:', task.jump_url);
    console.log('  - task.pageDuration:', task.pageDuration);
    console.log('  - task.page_duration:', task.page_duration);

    console.log('\n📋 toJSON() 后的对象:');
    const json = task.toJSON();
    console.log('  - json.jumpUrl:', json.jumpUrl);
    console.log('  - json.jump_url:', json.jump_url);
    console.log('  - json.pageDuration:', json.pageDuration);
    console.log('  - json.page_duration:', json.page_duration);

    console.log('\n🔍 完整 JSON 对象:');
    console.log(JSON.stringify(json, null, 2));

    // 测试 raw: true
    const taskRaw = await Task.findOne({
      where: { id: 14 },
      raw: true
    });

    console.log('\n📋 raw: true 查询结果:');
    console.log('  - taskRaw.jumpUrl:', taskRaw.jumpUrl);
    console.log('  - taskRaw.jump_url:', taskRaw.jump_url);
    console.log('  - taskRaw.pageDuration:', taskRaw.pageDuration);
    console.log('  - taskRaw.page_duration:', taskRaw.page_duration);

  } catch (error) {
    console.error('❌ 错误:', error.message);
  } finally {
    process.exit(0);
  }
}

testTaskAPI();
