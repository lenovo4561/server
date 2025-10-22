const mysql = require('mysql2/promise');

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '13249709366',
      database: 'jifen'
    });
    
    // 检查字段是否存在
    const [columns] = await conn.execute(`
      SELECT COLUMN_NAME, COLUMN_TYPE, COLUMN_DEFAULT, COLUMN_COMMENT 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'jifen' 
      AND TABLE_NAME = 'offerwall_configs' 
      AND COLUMN_NAME IN ('task_item_bg', 'background_color')
    `);
    
    console.log('===== 字段信息 =====');
    console.log(JSON.stringify(columns, null, 2));
    
    // 查询实际数据
    const [rows] = await conn.execute(`
      SELECT id, name, task_item_bg, background_color, status 
      FROM offerwall_configs 
      WHERE status = 2 
      ORDER BY id DESC 
      LIMIT 1
    `);
    
    console.log('\n===== 锁定配置的数据 =====');
    console.log(JSON.stringify(rows, null, 2));
    
    await conn.end();
  } catch(e) {
    console.error('❌ 错误:', e.message);
  }
})();
