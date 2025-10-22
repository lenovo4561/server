// 使用 Node.js 执行 SQL 添加 i18n_content 字段
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function addI18nField() {
  let connection;
  
  try {
    // 创建数据库连接
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '13249709366',
      database: 'jifen',
      multipleStatements: true
    });

    console.log('✅ 数据库连接成功');

    // 检查字段是否存在
    const [rows] = await connection.query(`
      SELECT COUNT(*) as count 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'jifen' 
      AND TABLE_NAME = 'tasks' 
      AND COLUMN_NAME = 'i18n_content'
    `);

    if (rows[0].count > 0) {
      console.log('ℹ️  字段 i18n_content 已存在');
    } else {
      console.log('🔧 开始添加 i18n_content 字段...');
      
      // 添加字段
      await connection.query(`
        ALTER TABLE tasks 
        ADD COLUMN i18n_content TEXT DEFAULT NULL 
        COMMENT '国际化文案(JSON格式)' 
        AFTER description
      `);
      
      console.log('✅ 字段 i18n_content 添加成功！');
    }

    // 显示表结构
    console.log('\n📋 tasks 表结构：');
    const [columns] = await connection.query('DESC tasks');
    console.table(columns);

  } catch (error) {
    console.error('❌ 执行失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n✅ 数据库连接已关闭');
    }
  }
}

// 执行
addI18nField();
