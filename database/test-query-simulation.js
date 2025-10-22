const mysql = require('mysql2/promise');

// 模拟后端查询，看看 Sequelize 会返回什么
async function testQuery() {
  console.log('🧪 模拟后端查询任务列表...\n');
  
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '13249709366',
      database: 'jifen'
    });

    console.log('✅ 数据库连接成功\n');

    // 模拟 Sequelize 的查询
    console.log('📋 执行查询（前5条）:');
    const [tasks] = await connection.query(`
      SELECT 
        t.*,
        tt.id as 'taskType.id',
        tt.name as 'taskType.name'
      FROM tasks t
      LEFT JOIN task_types tt ON t.task_type_id = tt.id
      WHERE t.status = 1
      ORDER BY t.priority DESC, t.sort ASC, t.created_at DESC
      LIMIT 5
    `);

    console.log(`\n✅ 查询到 ${tasks.length} 条任务\n`);

    tasks.forEach((task, index) => {
      console.log(`--- 任务 ${index + 1} ---`);
      console.log('ID:', task.id);
      console.log('标题:', task.title);
      console.log('跳转链接:', task.jump_url || '无');
      console.log('页面停留时长:', task.page_duration !== null ? `${task.page_duration}秒` : '无限制');
      console.log('奖励积分:', task.reward_points);
      console.log('');
    });

    // 检查字段是否存在
    if (tasks.length > 0) {
      const firstTask = tasks[0];
      const hasPageDuration = 'page_duration' in firstTask;
      
      console.log('🔍 字段检查:');
      console.log('page_duration 字段存在:', hasPageDuration ? '✅' : '❌');
      
      if (hasPageDuration) {
        console.log('page_duration 值:', firstTask.page_duration);
      }
    }

    await connection.end();

  } catch (error) {
    console.error('❌ 错误:', error.message);
    process.exit(1);
  }
}

testQuery();
