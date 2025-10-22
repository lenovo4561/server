// 快速测试路由注册
const http = require('http');

// 测试健康检查
http.get('http://localhost:3000/api/health', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('✅ /api/health 响应:', data);
  });
}).on('error', (err) => {
  console.error('❌ 无法连接到服务器:', err.message);
  console.log('\n可能的原因:');
  console.log('1. 服务器未启动');
  console.log('2. 端口3000被占用');
  console.log('3. 防火墙阻止连接');
});

// 等待2秒后测试积分墙接口
setTimeout(() => {
  const url = 'http://localhost:3000/api/offerwall/template?channel=CS001&time=' + Date.now() + '&userId=test_user_001&sign=test';
  http.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
      console.log('✅ /api/offerwall/template 响应状态:', res.statusCode);
      console.log('响应数据:', data.substring(0, 200));
    });
  }).on('error', (err) => {
    console.error('❌ 积分墙接口连接失败:', err.message);
  });
}, 2000);
