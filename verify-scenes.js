const mysql = require('mysql2/promise');

async function verifySceneTables() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '13249709366',
      database: 'jifen'
    });

    console.log('🔍 检查新创建的表...\n');

    // 检查场景相关的表
    const [tables] = await connection.query("SHOW TABLES LIKE '%scene%'");
    console.log('✅ 新创建的场景相关表:');
    tables.forEach(row => {
      const tableName = Object.values(row)[0];
      console.log(`   - ${tableName}`);
    });

    // 查看scenes表数据
    console.log('\n📊 场景表(scenes)数据:');
    const [scenes] = await connection.query('SELECT id, code, name, description, status FROM scenes');
    console.table(scenes);

    // 统计数据
    console.log('\n📈 数据统计:');
    const [sceneCount] = await connection.query('SELECT COUNT(*) as count FROM scenes');
    console.log(`   场景数量: ${sceneCount[0].count}`);

    const [relationCount] = await connection.query('SELECT COUNT(*) as count FROM offerwall_scene_relations');
    console.log(`   积分墙-场景关系: ${relationCount[0].count}`);

    const [taskRelationCount] = await connection.query('SELECT COUNT(*) as count FROM scene_task_relations');
    console.log(`   场景-任务关系: ${taskRelationCount[0].count}`);

    console.log('\n✅ 场景优化表创建成功！');
    console.log('\n📖 下一步: 查看 SCENE_OPTIMIZATION_QUICKSTART.md 开始开发');

    await connection.end();
  } catch (error) {
    console.error('❌ 错误:', error.message);
    process.exit(1);
  }
}

verifySceneTables();
