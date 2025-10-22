const http = require('http');
const crypto = require('crypto');

// 测试 /api/offerwall/welfare/tasks 接口

const HOST = 'localhost';
const PORT = 3000;

// 签名参数
const channel = 'test_channel';
const time = Math.floor(Date.now() / 1000);
const userId = 'test_user_123';
const secret = 'your_secret_key_here'; // 需要替换为实际的密钥

// 生成签名
function generateSign(params, secret) {
  const sortedParams = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');
  
  const signString = `${sortedParams}&secret=${secret}`;
  return crypto.createHash('md5').update(signString).digest('hex');
}

const params = {
  channel,
  time,
  userId,
  page: 1,
  limit: 5
};

const sign = generateSign(params, secret);

const postData = JSON.stringify({
  ...params,
  sign
});

const options = {
  hostname: HOST,
  port: PORT,
  path: '/api/offerwall/welfare/tasks',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('🚀 测试接口: /api/offerwall/welfare/tasks\n');
console.log('📝 请求参数:', params);
console.log('🔐 签名:', sign);
console.log('');

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      
      console.log('✅ 响应状态码:', res.statusCode);
      console.log('📦 响应数据:');
      console.log(JSON.stringify(response, null, 2));
      
      // 检查是否包含 page_duration
      if (response.data && response.data.data && response.data.data.length > 0) {
        console.log('\n🔍 检查第一个任务的字段:');
        const firstTask = response.data.data[0];
        console.log('任务ID:', firstTask.id);
        console.log('任务标题:', firstTask.title);
        console.log('跳转链接:', firstTask.jumpUrl || '无');
        console.log('页面停留时长:', firstTask.pageDuration !== undefined ? firstTask.pageDuration : '❌ 字段不存在');
        console.log('奖励积分:', firstTask.rewardPoints);
        
        console.log('\n📋 所有字段:');
        console.log(Object.keys(firstTask));
      }
      
    } catch (error) {
      console.error('❌ 解析响应失败:', error.message);
      console.log('原始响应:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ 请求失败:', error.message);
});

req.write(postData);
req.end();
