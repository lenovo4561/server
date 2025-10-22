const http = require('http');

async function testAPI() {
  console.log('🔍 测试任务列表 API 返回的字段格式...\n');

  // 首先需要登录获取 token
  const loginData = JSON.stringify({
    username: 'admin',
    password: '123456'
  });

  const loginOptions = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/users/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(loginData)
    }
  };

  return new Promise((resolve, reject) => {
    const loginReq = http.request(loginOptions, (loginRes) => {
      let loginBody = '';
      
      loginRes.on('data', (chunk) => {
        loginBody += chunk;
      });

      loginRes.on('end', () => {
        try {
          const loginResult = JSON.parse(loginBody);
          
          if (loginResult.code !== 200) {
            console.error('❌ 登录失败:', loginResult.message);
            reject(new Error(loginResult.message));
            return;
          }

          const token = loginResult.data.token;
          console.log('✅ 登录成功，获取到 token\n');

          // 使用 token 请求任务详情
          const taskOptions = {
            hostname: 'localhost',
            port: 3000,
            path: '/api/tasks/14',  // 查询ID为14的任务
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          };

          const taskReq = http.request(taskOptions, (taskRes) => {
            let taskBody = '';
            
            taskRes.on('data', (chunk) => {
              taskBody += chunk;
            });

            taskRes.on('end', () => {
              try {
                const taskResult = JSON.parse(taskBody);
                
                if (taskResult.code === 200) {
                  const task = taskResult.data;
                  
                  console.log('📝 API 返回的任务数据:');
                  console.log('  - task.jumpUrl:', task.jumpUrl);
                  console.log('  - task.jump_url:', task.jump_url);
                  console.log('  - task.pageDuration:', task.pageDuration);
                  console.log('  - task.page_duration:', task.page_duration);
                  
                  console.log('\n🔍 完整任务对象:');
                  console.log(JSON.stringify(task, null, 2));
                  
                  resolve();
                } else {
                  console.error('❌ 获取任务失败:', taskResult.message);
                  reject(new Error(taskResult.message));
                }
              } catch (error) {
                console.error('❌ 解析任务响应失败:', error.message);
                reject(error);
              }
            });
          });

          taskReq.on('error', (error) => {
            console.error('❌ 任务请求失败:', error.message);
            reject(error);
          });

          taskReq.end();
        } catch (error) {
          console.error('❌ 解析登录响应失败:', error.message);
          reject(error);
        }
      });
    });

    loginReq.on('error', (error) => {
      console.error('❌ 登录请求失败:', error.message);
      reject(error);
    });

    loginReq.write(loginData);
    loginReq.end();
  });
}

testAPI()
  .then(() => {
    console.log('\n✅ 测试完成');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ 测试失败:', error.message);
    process.exit(1);
  });
