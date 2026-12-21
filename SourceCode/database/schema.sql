-- =====================================================================
-- WaxSide - PostgreSQL schema (database: ecommdb)
-- Reference DDL. Spring Boot (ddl-auto=update) creates the same tables
-- automatically on first start, and DataInitializer seeds the demo data.
-- Run manually only if you want to create the tables yourself:
--   psql -U postgres -d ecommdb -f schema.sql
-- =====================================================================

CREATE TABLE IF NOT EXISTS users (
    id          BIGSERIAL PRIMARY KEY,
    full_name   VARCHAR(80)  NOT NULL,
    email       VARCHAR(120) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,              -- BCrypt hash
    role        VARCHAR(10)  NOT NULL CHECK (role IN ('USER', 'ADMIN')),
    created_at  TIMESTAMP    NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
    id              BIGSERIAL PRIMARY KEY,
    artist          VARCHAR(100)   NOT NULL,
    title           VARCHAR(150)   NOT NULL,
    genre           VARCHAR(10)    NOT NULL CHECK (genre IN ('RAP', 'RNB')),
    price           NUMERIC(10, 2) NOT NULL,
    stock           INTEGER        NOT NULL,
    release_year    INTEGER        NOT NULL,
    pressing        VARCHAR(40)    NOT NULL,        -- LP, 2LP Deluxe, Limited Color ...
    condition_grade VARCHAR(40)    NOT NULL,        -- Mint / Sealed ...
    rpm             VARCHAR(15)    NOT NULL,        -- 33 RPM / 45 RPM
    catalog_number  VARCHAR(30),
    description     TEXT,
    image_url       VARCHAR(300),
    created_at      TIMESTAMP      NOT NULL,
    version         BIGINT                          -- optimistic locking
);

CREATE TABLE IF NOT EXISTS product_tracks (
    product_id     BIGINT       NOT NULL REFERENCES products (id),
    track_position INTEGER      NOT NULL,
    title          VARCHAR(150) NOT NULL,
    duration       VARCHAR(10),
    PRIMARY KEY (product_id, track_position)
);

CREATE TABLE IF NOT EXISTS orders (
    id               BIGSERIAL PRIMARY KEY,
    order_number     VARCHAR(30)    NOT NULL UNIQUE,
    user_id          BIGINT         NOT NULL REFERENCES users (id),
    status           VARCHAR(15)    NOT NULL CHECK (status IN ('CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED')),
    total_amount     NUMERIC(10, 2) NOT NULL,
    shipping_address VARCHAR(255),
    created_at       TIMESTAMP      NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
    id             BIGSERIAL PRIMARY KEY,
    order_id       BIGINT         NOT NULL REFERENCES orders (id),
    product_id     BIGINT         NOT NULL REFERENCES products (id),
    product_artist VARCHAR(100)   NOT NULL,         -- snapshot at purchase time
    product_title  VARCHAR(150)   NOT NULL,
    quantity       INTEGER        NOT NULL,
    unit_price     NUMERIC(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS questions (
    id            BIGSERIAL PRIMARY KEY,
    product_id    BIGINT        NOT NULL REFERENCES products (id),
    user_id       BIGINT        NOT NULL REFERENCES users (id),
    question_text VARCHAR(1000) NOT NULL,
    answer_text   VARCHAR(2000),                    -- NULL = pending
    answered_by   BIGINT REFERENCES users (id),
    created_at    TIMESTAMP     NOT NULL,
    answered_at   TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_user      ON orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_questions_product ON questions (product_id);
