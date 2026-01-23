# cache

## Mục đích
Mục đích của mô-đun `cache` là cung cấp một cơ chế lưu trữ bộ nhớ đệm đơn giản, dựa trên tệp cho nội dung tài liệu. Nó cho phép các phần tử tài liệu (như kiến trúc hoặc mô-đun) được tạo ra được lưu trữ và truy xuất nhanh chóng từ hệ thống tệp, tránh việc tạo lại không cần thiết.

## Trách nhiệm
Mô-đun này có các trách nhiệm chính sau:
*   **Tạo khóa bộ nhớ đệm**: Tạo ra các khóa duy nhất cho các mục bộ nhớ đệm dựa trên loại nội dung, tên, danh sách tệp và tải trọng dữ liệu.
*   **Đọc từ bộ nhớ đệm**: Truy xuất nội dung được lưu trữ từ bộ nhớ đệm nếu có.
*   **Ghi vào bộ nhớ đệm**: Lưu trữ nội dung mới vào bộ nhớ đệm.
*   **Quản lý thư mục bộ nhớ đệm**: Đảm bảo thư mục bộ nhớ đệm tồn tại trên hệ thống tệp.

## Các tệp chính
*   `src/cache/docCache.ts`: Chứa tất cả logic cho các chức năng liên quan đến bộ nhớ đệm.

## Luồng thực thi

### 1. Tạo khóa bộ nhớ đệm
*   Hàm `getCacheKey` nhận một đối tượng `parts` chứa `kind`, `name`, `fileList` và `payload`.
*   Các phần này được nối thành một chuỗi duy nhất: `${parts.kind}:${parts.name}:${parts.fileList}:${parts.payload}`.
*   Một hàm băm SHA1 được tạo từ chuỗi này bằng cách sử dụng `sha1`.
*   Kết quả là một khóa bộ nhớ đệm duy nhất dưới dạng chuỗi hex SHA1.

### 2. Đọc từ bộ nhớ đệm
*   Hàm `readCache` nhận một `key` (khóa bộ nhớ đệm) làm đối số.
*   Nó xây dựng đường dẫn tệp đầy đủ bằng cách nối thư mục bộ nhớ đệm (`.ai-doc-cache`), khóa và phần mở rộng `.md`.
*   Nó kiểm tra xem tệp có tồn tại trên hệ thống tệp hay không.
*   Nếu tệp tồn tại, nội dung của nó được đọc (ở định dạng UTF-8) và trả về.
*   Nếu tệp không tồn tại, hàm trả về `null`.

### 3. Ghi vào bộ nhớ đệm
*   Hàm `writeCache` nhận một `key` và `content` (nội dung) làm đối số.
*   Nó đảm bảo thư mục bộ nhớ đệm (`.ai-doc-cache`) tồn tại bằng cách tạo nó nếu cần (với tùy chọn `recursive: true`).
*   Nội dung được cung cấp được ghi vào một tệp trong thư mục bộ nhớ đệm, với tên tệp là `${key}.md`.

## Các trường hợp ngoại lệ / Ràng buộc
*   **Thư mục bộ nhớ đệm cố định**: Thư mục bộ nhớ đệm được mã hóa cứng là `.ai-doc-cache` trong thư mục gốc của dự án.
*   **Định dạng tệp bộ nhớ đệm**: Tất cả nội dung bộ nhớ đệm được lưu trữ dưới dạng tệp `.md`.
*   **Thuật toán băm**: Khóa bộ nhớ đệm được tạo bằng thuật toán băm SHA1.
*   **Nội dung UTF-8**: Nội dung được đọc và ghi vào bộ nhớ đệm được coi là chuỗi mã hóa UTF-8.
*   **Không có cơ chế vô hiệu hóa/xóa bỏ**: Mô-đun này không cung cấp bất kỳ cơ chế tích hợp nào để vô hiệu hóa, cập nhật hoặc xóa bỏ các mục bộ nhớ đệm cũ. Nếu các tham số đầu vào cho `getCacheKey` thay đổi, một khóa mới sẽ được tạo, dẫn đến một mục bộ nhớ đệm mới thay vì sửa đổi một mục hiện có. Việc quản lý vòng đời bộ nhớ đệm (ví dụ: dọn dẹp các mục cũ) phải được xử lý bởi một mô-đun cấp cao hơn.
*   **Xử lý lỗi cơ bản**: `readCache` trả về `null` nếu tệp không tồn tại. Các lỗi hệ thống tệp khác (ví dụ: vấn đề về quyền truy cập khi ghi tệp) không được xử lý rõ ràng trong các hàm của mô-đun và sẽ được lan truyền.