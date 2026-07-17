-- Tạo database nếu chưa có và chọn database
CREATE DATABASE IF NOT EXISTS asmaw_db;
USE asmaw_db;

-- 1. Thêm Users mẫu (Mật khẩu cho tất cả đều là: password)
INSERT INTO users (name, email, password, role, created_at, updated_at) VALUES 
('Admin User', 'admin@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', NOW(), NOW()),
('Normal User', 'user@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer', NOW(), NOW()),
('Staff User', 'staff@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'staff', NOW(), NOW()),
('Shipper User', 'shipper@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'shipper', NOW(), NOW());

-- 2. Thêm Categories mẫu
INSERT INTO categories (name, slug, description, created_at, updated_at) VALUES 
('Áo Khoác', 'ao-khoac', 'Áo khoác cao cấp mùa đông', NOW(), NOW()),
('Đồ Len', 'do-len', 'Trang phục dạ, len dệt kim', NOW(), NOW()),
('Đồ May Đo', 'do-may-do', 'Đồ âu, linen may đo thanh lịch', NOW(), NOW());

-- 3. Thêm Products mẫu
INSERT INTO products (category_id, name, slug, description, price, status, created_at, updated_at) VALUES 
(2, 'Áo Len Vặn Thừng Cashmere', 'ao-len-cashmere', 'Trắng Kem, sợi cashmere mềm mại', 8500000, 'active', NOW(), NOW()),
(1, 'Áo Khoác Dạ Dáng Đứng', 'ao-khoac-da', 'Màu Charcoal, dạ dày dặn phom chuẩn', 12000000, 'active', NOW(), NOW()),
(3, 'Quần Linen Xếp Ly', 'quan-linen-xep-ly', 'Màu Cát, thoáng mát cho ngày hè', 4500000, 'active', NOW(), NOW()),
(3, 'Áo Sơ Mi Poplin Oversized', 'ao-somi-poplin', 'Trắng Optic, cơ bản và dễ phối', 2950000, 'active', NOW(), NOW()),
(2, 'Áo Thun Pha Lụa Essential', 'ao-thun-pha-lua', 'Màu Obsidian, sang trọng tinh tế', 2200000, 'active', NOW(), NOW()),
(1, 'Áo Blazer Linen Oversize', 'blazer-linen', 'Sự pha trộn của vải tự nhiên và thanh lịch', 2890000, 'active', NOW(), NOW());

-- 4. Thêm Coupons mẫu (promotion-service)
CREATE TABLE IF NOT EXISTS coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    discount_percent INT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO coupons (code, discount_percent, description) VALUES
('ASMAW50', 50, 'Giảm 50% cho toàn bộ sản phẩm Sale cuối mùa'),
('WELCOME20', 20, 'Giảm 20% cho khách hàng mới'),
('FREESHIP', 10, 'Giảm 10% hỗ trợ vận chuyển');

-- 5. Thêm Orders mẫu (order-service)
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(15,2) NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO orders (user_id, total_amount, status) VALUES
(2, 11390000, 'delivered'),
(2, 4500000, 'processing');

-- 6. Thêm Order Items mẫu (order-service)
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
(1, 1, 1, 8500000),
(1, 6, 1, 2890000),
(2, 3, 1, 4500000);
