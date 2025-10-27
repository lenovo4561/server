/**
 * 测试 Analytics API
 */

async function testAnalyticsAPI() {
  const testData = {
    appKey: "H5_DETAIL_PAGE",
    events: [
      {
        eventName: "page_view",
        eventData: {
          url: "http://localhost/detail.html",
          title: "测试页面",
          deviceType: "desktop",
          osType: "Windows",
          browserType: "Chrome",
        },
        sessionId: "test_session_" + Date.now(),
        timestamp: Date.now(),
        urlParams: { taskId: 13 },
      },
    ],
    timestamp: Date.now(),
  };

  try {
    const response = await fetch("http://localhost:3000/api/analytics", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(testData),
    });

    const result = await response.json();
    console.log("✅ 测试成功!");
    console.log("响应:", JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("❌ 测试失败:", error.message);
  }
}

// 使用 node-fetch 如果环境不支持原生 fetch
const fetch = globalThis.fetch || require("node-fetch");

testAnalyticsAPI();
