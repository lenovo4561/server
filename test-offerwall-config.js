const axios = require('axios');
const crypto = require('crypto');

(async () => {
  try {
    // 模拟签名
    const channel = 'CS001';
    const userId = '55';
    const time = Date.now().toString();
    const productKey = '804c73bec6c891128b7059b22da5f2a9faf4b93e056ff33db26fd527161d2512';
    
    const signStr = `channel=${channel}&time=${time}&userId=${userId}`;
    const sign = crypto.createHash('md5').update(signStr + productKey).digest('hex');
    
    console.log('请求参数:', {
      channel,
      userId,
      time,
      sign
    });
    
    const response = await axios.post('http://localhost:3000/api/offerwall/config', {
      channel,
      userId,
      time,
      sign
    });
    
    console.log('\n===== 接口返回数据 =====');
    console.log(JSON.stringify(response.data, null, 2));
    
    // 重点检查 taskCard
    if (response.data.data && response.data.data.adSection && response.data.data.adSection.taskCard) {
      console.log('\n===== taskCard 数据 =====');
      console.log(JSON.stringify(response.data.data.adSection.taskCard, null, 2));
    }
    
    // 检查 global
    if (response.data.data && response.data.data.global) {
      console.log('\n===== global 数据 =====');
      console.log(JSON.stringify(response.data.data.global, null, 2));
    }
    
  } catch(e) {
    console.error('❌ 错误:', e.message);
    if (e.response) {
      console.error('响应数据:', e.response.data);
    }
  }
})();
