## Hướng dẫn Triển khai

Do hệ thống sử dụng kiến trúc Microservices và đã có sẵn file `docker-compose.yml`, phương pháp tối ưu nhất để triển khai lên VPS là sử dụng **Docker và Docker Compose**.

### Yêu cầu Server/VPS
Server của bạn cần cài đặt sẵn:
- **Git**
- **Docker**
- **Docker Compose plugin**

### Các bước cài đặt cụ thể
**Bước 1: Tải mã nguồn về Server**
```bash
git clone <URL_của_repo_trên_Github_cua_ban>
cd FashionWebsite
```

**Bước 2: Cấu hình biến môi trường (.env)**
- Hãy đi vào từng service nhỏ bên trong mục `backend/` và sao chép `.env.example` thành `.env`.
- Chỉnh sửa file `.env` của các service đó để cấu hình thông tin Database, Redis (phải trỏ tới các tên biến của database container sắp chạy).

**Bước 3: Chạy hệ thống bằng Docker Compose**
Từ thư mục gốc dự án, thực hiện lệnh dưới đây để build và khởi chạy tất cả các dịch vụ (Gồm DB, API, v.v.):
```bash
docker-compose up -d --build
```

**Bước 4: Cài đặt Dependencies và Chạy CSDL (Migrate) cho từng Microservices**
Sau khi container đã hoạt động, bạn sẽ cần thực thi các lệnh cài đặt bên trong chúng.
*Ví dụ đối với `auth-service`:*
```bash
docker-compose exec auth-service composer install
docker-compose exec auth-service php artisan key:generate
docker-compose exec auth-service php artisan migrate --seed
```
Thực hiện tương tự cho các service khác (`cart-service`, `catalog-service`, `inventory-service` v.v...) nếu được cấu hình.
*(Lưu ý: Nếu bạn có sẵn bash script như `setup_backend.sh` thì có thể chạy nó trên Linux thay vì gõ từng lệnh trên).*

**Bước 5: Kiểm tra trạng thái hệ thống**
- Để xem các máy chủ Microservices có đang chạy hay không:
  ```bash
  docker-compose ps
  ```
- Xem nhật ký hoạt động (Logs) nếu bị báo lỗi 500:
  ```bash
  docker-compose logs -f
  ```

### Các lệnh quản trị khác
- Tắt hệ thống:
  ```bash
  docker-compose down
  ```
- Khởi động lại một service cụ thể:
  ```bash
  docker-compose restart <tên_service>
  ```