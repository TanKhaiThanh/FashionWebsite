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
('Áo Thun Nam', 'ao-thun-nam', 'Các loại áo thun thời trang nam', NOW(), NOW()),
('Quần Jean Nữ', 'quan-jean-nu', 'Quần Jean nữ cao cấp', NOW(), NOW());

-- 3. Thêm Products mẫu
INSERT INTO products (category_id, name, slug, description, price, status, created_at, updated_at) VALUES 
(1, 'Áo Thun Basic Đen', 'ao-thun-basic-den', 'Áo thun basic màu đen chất cotton', 150000, 'active', NOW(), NOW()),
(1, 'Áo Thun Trắng In Hình', 'ao-thun-trang-in-hinh', 'Áo thun trắng nam in hình 3D', 180000, 'active', NOW(), NOW()),
(2, 'Quần Jean Skinny', 'quan-jean-skinny', 'Quần jean skinny fit lưng cao', 350000, 'active', NOW(), NOW()),
(2, 'Quần Jean Ống Rộng', 'quan-jean-ong-rong', 'Quần jean nữ ống suông dáng rộng', 380000, 'active', NOW(), NOW());
