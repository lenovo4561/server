const mysql = require('mysql2/promise');

async function checkTaskData() {
  console.log('🔍 检查任务数据中的 jump_url 和 page_duration 字段...\n');
  
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '13249709366',
      database: 'jifen'
    });

    console.log('✅ 数据库连接成功\n');

    // 查询任务数据
    console.log('📋 任务数据（前5条）:');
    const [tasks] = await connection.query(`
      SELECT 
        id,
        title,
        jump_url,
        page_duration,
        reward_points,
        status
      FROM tasks
      ORDER BY id DESC
      LIMIT 5
    `);

    console.table(tasks);

    // 检查字段
    if (tasks.length > 0) {
      console.log('\n🔍 第一条任务的字段:');
      console.log('jump_url:', tasks[0].jump_url);
      console.log('page_duration:', tasks[0].page_duration);
      
      console.log('\n📊 字段名列表:');
      console.log(Object.keys(tasks[0]));
    }

    await connection.end();

  } catch (error) {
    console.error('❌ 错误:', error.message);
    process.exit(1);
  }
}

checkTaskData();
