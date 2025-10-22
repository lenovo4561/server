@echo off
REM 数据库迁移脚本
REM 用法: migrate-apps.bat

echo ================================
echo 积分墙系统 - 多APP应用管理迁移
echo ================================
echo.

REM 设置MySQL路径 (请根据实际安装路径修改)
set MYSQL_PATH=C:\Program Files\MySQL\MySQL Server 8.0\bin
set MYSQL="%MYSQL_PATH%\mysql.exe"

REM 数据库配置
set DB_HOST=localhost
set DB_PORT=3306
set DB_USER=root
set DB_PASS=
set DB_NAME=jifen

echo 正在执行数据库迁移...
echo.

REM 执行迁移SQL
%MYSQL% -h%DB_HOST% -P%DB_PORT% -u%DB_USER% %DB_NAME% < database\apps_migration.sql

if %errorlevel% equ 0 (
    echo.
    echo ================================
    echo 迁移成功完成!
    echo ================================
    echo.
    echo 已完成以下操作:
    echo 1. 创建 apps 表
    echo 2. 在 tasks 表添加 app_id 字段
    echo 3. 在 ad_configs 表添加 app_id 字段
    echo 4. 在 signin_configs 表添加 app_id 字段
    echo.
    echo 提示: 
    echo - 现有数据的 app_id 默认为 NULL (全局配置)
    echo - 新创建的任务/广告/签到配置需要关联到具体的APP
    echo.
) else (
    echo.
    echo ================================
    echo 迁移失败!
    echo ================================
    echo.
    echo 请检查:
    echo 1. MySQL是否正在运行
    echo 2. 数据库配置是否正确
    echo 3. 用户权限是否足够
    echo 4. apps_migration.sql 文件是否存在
    echo.
    echo 如需修改MySQL路径,请编辑此批处理文件的 MYSQL_PATH 变量
    echo 当前配置: %MYSQL_PATH%
    echo.
)

pause
