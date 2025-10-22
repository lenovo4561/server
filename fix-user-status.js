const mysql = require('mysql2/promise');

async function fixUserStatus() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '13249709366',
    database: 'jifen'
  });

  try {
    console.log('🔍 检查用户状态...\n');
    
    // 查询用户当前状态
    const [rows] = await connection.execute(
      'SELECT id, username, email, status, audit_status FROM users WHERE id = 3'
    );
    
    if (rows.length === 0) {
      console.log('❌ 用户ID=3不存在');
      return;
    }
    
    const user = rows[0];
    console.log('用户信息:');
    console.log(`  ID: ${user.id}`);
    console.log(`  用户名: ${user.username}`);
    console.log(`  邮箱: ${user.email}`);
    console.log(`  状态: ${user.status} ${user.status === 1 ? '✅' : '❌ (需要为1)'}`);
    console.log(`  审核状态: ${user.audit_status}\n`);
    
    if (user.status !== 1) {
      console.log('⚠️  检测到用户状态异常,正在修复...\n');
      
      // 更新用户状态
      await connection.execute(
        'UPDATE users SET status = 1 WHERE id = 3'
      );
      
      console.log('✅ 用户状态已更新为: 1 (启用)\n');
      
      // 验证修复
      const [verifyRows] = await connection.execute(
        'SELECT id, username, status FROM users WHERE id = 3'
      );
      
      console.log('验证修复结果:');
      console.log(`  状态: ${verifyRows[0].status} ${verifyRows[0].status === 1 ? '✅' : '❌'}\n`);
      
      console.log('📝 后续步骤:');
      console.log('  1. 刷新浏览器页面');
      console.log('  2. 重新登录(如果需要)');
      console.log('  3. 重新尝试创建任务类型\n');
    } else {
      console.log('✅ 用户状态正常,无需修复\n');
      console.log('🔍 其他可能的问题:');
      console.log('  1. Token 已过期 - 请重新登录');
      console.log('  2. 请求路径错误 - 检查 API 路径');
      console.log('  3. 权限不足 - 检查用户角色和权限\n');
    }
    
  } catch (error) {
    console.error('❌ 错误:', error.message);
  } finally {
    await connection.end();
  }
}

fixUserStatus();
