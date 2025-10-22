@echo off
echo =============================================
echo 执行积分墙Plus配置数据库迁移
echo =============================================
echo.

REM 设置数据库信息
set DB_USER=root
set DB_NAME=jifen
set MIGRATION_FILE=offerwall_migration.sql

echo 正在连接数据库 %DB_NAME%...
echo 请输入MySQL root密码:
echo.

REM 执行迁移脚本
mysql -u %DB_USER% -p %DB_NAME% < database\%MIGRATION_FILE%

if %errorlevel% equ 0 (
    echo.
    echo =============================================
    echo ✓ 数据库迁移成功完成！
    echo =============================================
    echo.
    echo 已创建表：offerwall_configs
    echo.
    echo 现在可以启动后端服务了：
    echo npm run dev
    echo.
) else (
    echo.
    echo =============================================
    echo ✗ 数据库迁移失败！
    echo =============================================
    echo 请检查：
    echo 1. MySQL是否正在运行
    echo 2. 数据库名称是否正确
    echo 3. 用户名密码是否正确
    echo.
)

pause
