WaxSide - Database (PostgreSQL)
===============================

Database name : ecommdb
User          : postgres
Password      : set with the DB_PASSWORD environment variable (default "postgres")

1) Create the database (once)
   psql -U postgres -h localhost -c "CREATE DATABASE ecommdb;"

2) Start the backend. Hibernate (spring.jpa.hibernate.ddl-auto=update) creates the
   tables and DataInitializer inserts the demo data (11 records, 2 users,
   2 orders, 3 questions) - only when the tables are empty.
   schema.sql in this folder documents the same tables.

3) Back up the database (file for submission, goes in THIS folder)
   pg_dump -U postgres -h localhost -p 5432 -d ecommdb -F c -f ecommdb_backup.dump
   (or run backup_db.bat from this folder)

4) Restore from the backup (e.g. on another computer)
   psql -U postgres -h localhost -c "CREATE DATABASE ecommdb;"
   pg_restore -U postgres -h localhost -p 5432 -d ecommdb --no-owner ecommdb_backup.dump

Tables: users, products, product_tracks, orders, order_items, questions

Demo accounts
   ADMIN : admin@waxside.com / Admin123!
   USER  : demo@waxside.com  / User123!
