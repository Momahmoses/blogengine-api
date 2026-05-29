-- BlogEngine API — MySQL Schema
-- Run: mysql -u root -p blogengine_db < database/schema.sql

CREATE TABLE IF NOT EXISTS users (
    id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    display_name  VARCHAR(80) NOT NULL,
    role          ENUM('author','editor','admin') DEFAULT 'author',
    bio           TEXT,
    avatar_url    TEXT,
    is_active     TINYINT(1) DEFAULT 1,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) UNIQUE NOT NULL,
    slug        VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tags (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(60) UNIQUE NOT NULL,
    slug       VARCHAR(60) UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS posts (
    id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    author_id        BIGINT UNSIGNED NOT NULL REFERENCES users(id),
    category_id      BIGINT UNSIGNED REFERENCES categories(id) ON DELETE SET NULL,
    title            VARCHAR(255) NOT NULL,
    slug             VARCHAR(255) UNIQUE NOT NULL,
    content          LONGTEXT NOT NULL,
    excerpt          TEXT,
    featured_image   TEXT,
    status           ENUM('draft','published','archived') DEFAULT 'draft',
    meta_title       VARCHAR(255),
    meta_description VARCHAR(320),
    view_count       INT UNSIGNED DEFAULT 0,
    is_deleted       TINYINT(1) DEFAULT 0,
    published_at     DATETIME,
    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_slug (slug),
    INDEX idx_author (author_id),
    INDEX idx_status (status),
    INDEX idx_published (published_at DESC)
);

CREATE TABLE IF NOT EXISTS post_tags (
    post_id BIGINT UNSIGNED NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    tag_id  BIGINT UNSIGNED NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, tag_id)
);

CREATE TABLE IF NOT EXISTS comments (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    post_id    BIGINT UNSIGNED NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id    BIGINT UNSIGNED NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id  BIGINT UNSIGNED REFERENCES comments(id) ON DELETE CASCADE,
    content    TEXT NOT NULL,
    status     ENUM('pending','approved','spam') DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_post_comments (post_id, status)
);

CREATE TABLE IF NOT EXISTS media (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    uploaded_by BIGINT UNSIGNED NOT NULL REFERENCES users(id),
    filename    VARCHAR(255) NOT NULL,
    url         TEXT NOT NULL,
    mime_type   VARCHAR(100),
    size_bytes  INT UNSIGNED,
    alt_text    VARCHAR(255),
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_uploader (uploaded_by)
);
