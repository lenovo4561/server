const mysql = require('mysql2/promise');

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '13249709366',
      database: 'jifen'
    });
    
    await conn.execute(`
      ALTER TABLE offerwall_configs 
      ADD COLUMN task_item_bg VARCHAR(20) DEFAULT '#16213e' 
      COMMENT '任务条目背景色(广告背景)' 
      AFTER ad_inner_bg_color
    `);
    
    console.log('✅ 字段添加成功');
    await conn.end();
  } catch(e) {
    if(e.message.includes('Duplicate column')) {
      console.log('⚠️ 字段已存在，跳过');
    } else {
      console.error('❌ 错误:', e.message);
    }
  }
})();
