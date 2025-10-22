@echo off
echo =============================================
echo 检查数据库表状态
echo =============================================
echo.

set DB_USER=root
set DB_NAME=jifen

echo 请输入MySQL root密码:
echo.

REM 检查表是否存在
mysql -u %DB_USER% -p -e "USE %DB_NAME%; SHOW TABLES LIKE 'offerwall_configs'; DESC offerwall_configs;"

if %errorlevel% equ 0 (
    echo.
    echo =============================================
    echo ✓ 表 offerwall_configs 已存在
    echo =============================================
    echo.
) else (
    echo.
    echo =============================================
    echo ✗ 表 offerwall_configs 不存在
    echo =============================================
    echo.
    echo 请先运行迁移脚本：
    echo migrate-offerwall.bat
    echo.
)

pause
