/**
 * 测试 jumpUrl 自动追加 taskId 参数功能
 */

/**
 * 工具函数：为URL追加taskId参数
 */
function appendTaskIdToUrl(url, taskId) {
  if (!url) return null;

  try {
    const urlObj = new URL(url);
    // 检查是否已有参数
    if (urlObj.search) {
      // 有参数，用 & 追加
      urlObj.searchParams.set("taskId", String(taskId));
    } else {
      // 无参数，用 ? 追加
      urlObj.searchParams.append("taskId", String(taskId));
    }
    return urlObj.toString();
  } catch (error) {
    // URL解析失败，手动拼接
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}taskId=${taskId}`;
  }
}

// 测试用例
const testCases = [
  {
    name: "无参数的URL",
    url: "http://192.168.6.235:7000/detail.html",
    taskId: 17,
    expected: "http://192.168.6.235:7000/detail.html?taskId=17",
  },
  {
    name: "有参数的URL",
    url: "http://192.168.6.235:7000/detail.html?channel=xxx",
    taskId: 17,
    expected: "http://192.168.6.235:7000/detail.html?channel=xxx&taskId=17",
  },
  {
    name: "已有taskId参数的URL（应该替换）",
    url: "http://192.168.6.235:7000/detail.html?taskId=99",
    taskId: 17,
    expected: "http://192.168.6.235:7000/detail.html?taskId=17",
  },
  {
    name: "多个参数的URL",
    url: "http://192.168.6.235:7000/detail.html?channel=xxx&userId=123",
    taskId: 17,
    expected:
      "http://192.168.6.235:7000/detail.html?channel=xxx&userId=123&taskId=17",
  },
  {
    name: "HTTPS URL",
    url: "https://example.com/page",
    taskId: 25,
    expected: "https://example.com/page?taskId=25",
  },
  {
    name: "带端口号的URL",
    url: "http://localhost:8080/app?id=1",
    taskId: 30,
    expected: "http://localhost:8080/app?id=1&taskId=30",
  },
  {
    name: "相对路径URL（手动拼接）",
    url: "/detail.html",
    taskId: 17,
    expected: "/detail.html?taskId=17",
  },
  {
    name: "相对路径带参数",
    url: "/detail.html?channel=test",
    taskId: 17,
    expected: "/detail.html?channel=test&taskId=17",
  },
];

console.log("🧪 测试 jumpUrl 自动追加 taskId 参数功能\n");

let passCount = 0;
let failCount = 0;

testCases.forEach((testCase, index) => {
  const result = appendTaskIdToUrl(testCase.url, testCase.taskId);
  const passed = result === testCase.expected;

  if (passed) {
    passCount++;
    console.log(`✅ 测试 ${index + 1}: ${testCase.name}`);
  } else {
    failCount++;
    console.log(`❌ 测试 ${index + 1}: ${testCase.name}`);
    console.log(`   输入: ${testCase.url}`);
    console.log(`   期望: ${testCase.expected}`);
    console.log(`   实际: ${result}`);
  }
});

console.log(`\n📊 测试结果: ${passCount} 通过, ${failCount} 失败`);

if (failCount === 0) {
  console.log("🎉 所有测试通过！");
} else {
  console.log("⚠️  部分测试失败，请检查代码");
  process.exit(1);
}
