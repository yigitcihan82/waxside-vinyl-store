@echo off
REM Creates ecommdb_backup.dump next to this script (PostgreSQL custom format).
REM PostgreSQL's bin folder must be on PATH, e.g. C:\Program Files\PostgreSQL\17\bin
cd /d "%~dp0"
pg_dump -U postgres -h localhost -p 5432 -d ecommdb -F c -f ecommdb_backup.dump
if %errorlevel%==0 (echo Backup written to %cd%\ecommdb_backup.dump) else (echo Backup FAILED)
pause
