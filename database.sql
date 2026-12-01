CREATE DATABASE IF NOT EXISTS jesus_brand
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE jesus_brand;

CREATE TABLE admins (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    last_login_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE site_settings (
    setting_key VARCHAR(100) PRIMARY KEY,
    setting_value TEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE services (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    slug VARCHAR(180) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    image_path VARCHAR(500) NULL,
    is_published TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE group_members (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    role VARCHAR(120) NOT NULL,
    bio TEXT NULL,
    image_path VARCHAR(500) NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_published TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE music_releases (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    release_type ENUM('single', 'album', 'ep') NOT NULL DEFAULT 'single',
    description TEXT NULL,
    cover_image VARCHAR(500) NULL,
    release_date DATE NULL,
    spotify_url VARCHAR(500) NULL,
    apple_music_url VARCHAR(500) NULL,
    youtube_url VARCHAR(500) NULL,
    is_published TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_music_published_date (is_published, release_date)
) ENGINE=InnoDB;

CREATE TABLE videos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    description TEXT NULL,
    video_url VARCHAR(500) NOT NULL,
    thumbnail_path VARCHAR(500) NULL,
    published_at DATE NULL,
    is_published TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE events (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    event_date DATE NOT NULL,
    event_time TIME NULL,
    venue VARCHAR(180) NOT NULL,
    city VARCHAR(120) NULL,
    description TEXT NULL,
    poster VARCHAR(500) NULL,
    ticket_url VARCHAR(500) NULL,
    is_published TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_events_public_date (is_published, event_date)
) ENGINE=InnoDB;

CREATE TABLE gallery_images (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    image_path VARCHAR(500) NOT NULL,
    alt_text VARCHAR(255) NULL,
    category VARCHAR(100) NULL,
    is_published TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE products (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    image_path VARCHAR(500) NULL,
    is_published TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_products_public (is_published)
) ENGINE=InnoDB;

CREATE TABLE product_variants (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT UNSIGNED NOT NULL,
    sku VARCHAR(80) NOT NULL UNIQUE,
    size VARCHAR(50) NULL,
    colour VARCHAR(80) NULL,
    stock INT UNSIGNED NOT NULL DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
    INDEX idx_variants_product (product_id)
) ENGINE=InnoDB;

CREATE TABLE bookings (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    reference VARCHAR(24) NOT NULL UNIQUE,
    full_name VARCHAR(160) NOT NULL,
    organisation VARCHAR(180) NOT NULL,
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    event_type VARCHAR(120) NOT NULL,
    requested_service VARCHAR(160) NOT NULL,
    event_date DATE NOT NULL,
    event_time TIME NULL,
    venue VARCHAR(180) NOT NULL,
    location VARCHAR(180) NOT NULL,
    audience_size INT UNSIGNED NULL,
    budget DECIMAL(10, 2) NULL,
    details TEXT NULL,
    status ENUM('new', 'reviewing', 'confirmed', 'declined') NOT NULL DEFAULT 'new',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_bookings_status_date (status, event_date)
) ENGINE=InnoDB;

CREATE TABLE contact_messages (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(160) NOT NULL,
    email VARCHAR(190) NOT NULL,
    subject VARCHAR(180) NULL,
    message TEXT NOT NULL,
    status ENUM('new', 'read', 'replied') NOT NULL DEFAULT 'new',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE newsletter_subscribers (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(190) NOT NULL UNIQUE,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    subscribed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE orders (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_reference VARCHAR(24) NOT NULL UNIQUE,
    full_name VARCHAR(160) NOT NULL,
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    shipping_address TEXT NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    status ENUM('new', 'processing', 'fulfilled', 'cancelled') NOT NULL DEFAULT 'new',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_orders_status (status)
) ENGINE=InnoDB;

CREATE TABLE order_items (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL,
    variant_id BIGINT UNSIGNED NOT NULL,
    product_name VARCHAR(180) NOT NULL,
    variant_label VARCHAR(140) NULL,
    quantity INT UNSIGNED NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    FOREIGN KEY (variant_id) REFERENCES product_variants (id),
    INDEX idx_order_items_order (order_id)
) ENGINE=InnoDB;

INSERT INTO site_settings (setting_key, setting_value)
VALUES
    ('brand_name', 'Jesus Brand'),
    ('slogan', 'Faith. Worship. Music. Impact.'),
    ('contact_email', 'hello@jesusbrand.co.za'),
    ('contact_phone', '+27 00 000 0000'),
    ('instagram_url', 'https://instagram.com'),
    ('youtube_url', 'https://youtube.com');

INSERT INTO services (title, slug, description, sort_order)
VALUES
    (
        'Gospel performances',
        'gospel-performances',
        'A vibrant live gospel set for conferences, concerts and community gatherings.',
        1
    ),
    (
        'Worship sessions',
        'worship-sessions',
        'Create space for heartfelt worship at church services and retreats.',
        2
    ),
    (
        'Youth gatherings',
        'youth-gatherings',
        'High-energy music and a message of hope for the next generation.',
        3
    ),
    (
        'Music collaborations',
        'music-collaborations',
        'Partner with Jesus Brand on recordings and creative gospel projects.',
        4
    );

INSERT INTO group_members (name, role, bio, sort_order)
VALUES
    (
        'Jesus Brand',
        'Gospel collective',
        'A South African music ministry bringing people together through worship.',
        1
    );

INSERT INTO music_releases (
    title,
    release_type,
    description,
    release_date,
    spotify_url,
    apple_music_url,
    youtube_url
)
VALUES
    (
        'A New Song',
        'single',
        'A celebration of hope and renewed faith.',
        '2025-02-14',
        'https://open.spotify.com/',
        'https://music.apple.com/',
        'https://youtube.com/'
    );

INSERT INTO videos (title, description, video_url, published_at)
VALUES
    (
        'Jesus Brand Live Worship',
        'A moment of worship with Jesus Brand.',
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        '2025-01-20'
    );

INSERT INTO events (
    title,
    event_date,
    event_time,
    venue,
    city,
    description,
    poster,
    ticket_url,
    is_published
)
VALUES
    (
        'Evening of Worship',
        '2027-03-20',
        '18:00:00',
        'Grace Community Hall',
        'Johannesburg',
        'An evening of gospel music and worship with Jesus Brand.',
        'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=80',
        NULL,
        1
    ),
    (
        'Hope Rising Gospel Festival',
        '2027-05-08',
        '15:00:00',
        'City Arena',
        'Pretoria',
        'A celebration of gospel voices and community.',
        'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=80',
        NULL,
        1
    );

INSERT INTO products (name, slug, description, price, image_path)
VALUES
    (
        'Jesus Brand Signature Tee',
        'jesus-brand-signature-tee',
        'Soft cotton tee with the Jesus Brand wordmark. Faith for every day.',
        299.00,
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80'
    ),
    (
        'Worship Hoodie',
        'worship-hoodie',
        'A warm everyday hoodie with a quiet message of worship.',
        649.00,
        'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80'
    );

INSERT INTO product_variants (product_id, sku, size, colour, stock)
VALUES
    (1, 'JBRAND-TEE-BLK-S', 'S', 'Black', 10),
    (1, 'JBRAND-TEE-BLK-M', 'M', 'Black', 15),
    (1, 'JBRAND-TEE-BLK-L', 'L', 'Black', 12),
    (2, 'JBRAND-HOOD-BLK-M', 'M', 'Black', 8),
    (2, 'JBRAND-HOOD-BLK-L', 'L', 'Black', 8);
