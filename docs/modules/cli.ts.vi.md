# cli.ts

## Mục đích
Tệp `cli.ts` là điểm khởi đầu cho giao diện dòng lệnh (CLI) của ứng dụng `ai-doc-agent`. Nó định nghĩa cấu trúc lệnh, tùy chọn và các hành động tương ứng, cho phép người dùng tương tác với công cụ thông qua terminal.

## Trách nhiệm
`cli.ts` chịu trách nhiệm chính cho các tác vụ sau:
- **Khởi tạo CLI:** Thiết lập chương trình CLI sử dụng thư viện `commander`, bao gồm tên, mô tả và phiên bản của công cụ.
- **Định nghĩa lệnh:**
    - Lệnh `doctor`: Để kiểm tra môi trường, khóa API OpenAI và giới hạn tỷ lệ.
    - Lệnh `generate`: Để tạo tài liệu dựa trên mã nguồn, với nhiều tùy chọn cấu hình.
- **Phân tích cú pháp đối số:** Xử lý các đối số và tùy chọn được truyền từ dòng lệnh.
- **Điều phối hành động:** Gọi các hàm xử lý tương ứng từ các module khác (`./commands/doctor` và `./commands/generate`) dựa trên lệnh đã được thực thi.

## Các tệp chính liên quan
Module này tương tác hoặc phụ thuộc vào các tệp và thư viện sau:
- `src/commands/generate.ts`: Chứa logic chính để tạo tài liệu, được gọi khi lệnh `generate` được thực thi.
- `src/commands/doctor.ts`: Chứa logic để kiểm tra môi trường, được gọi khi lệnh `doctor` được thực thi.
- `commander`: Thư viện Node.js được sử dụng để xây dựng giao diện dòng lệnh.
- `dotenv/config`: Dùng để tải các biến môi trường từ tệp `.env`.

## Luồng thực thi
Khi `cli.ts` được thực thi (ví dụ: `ai-doc-agent <command>`), luồng hoạt động như sau:
1.  **Tải biến môi trường:** Dòng `import "dotenv/config";` sẽ tải các biến môi trường từ tệp `.env` vào `process.env`.
2.  **Khởi tạo chương trình:** Một thể hiện mới của `Command` được tạo và cấu hình với tên (`ai-doc-agent`), mô tả (`AI-powered documentation generator`) và phiên bản (`0.1.12`).
3.  **Định nghĩa lệnh `doctor`:**
    *   Lệnh `doctor` được định nghĩa với mô tả "Check environment, OpenAI API key, and rate limits".
    *   Khi lệnh này được gọi, hàm hành động của nó sẽ nhập động (`await import`) module `./commands/doctor` và thực thi hàm `runDoctor()`.
4.  **Định nghĩa lệnh `generate`:**
    *   Lệnh `generate` được định nghĩa với nhiều tùy chọn (`--since`, `--output`, `--only`, `--max-files`, `--max-chars`, `--module`, `--max-modules`, `--vietnamese`, `--language`).
    *   Khi lệnh này được gọi:
        *   Các giá trị tùy chọn được chuẩn hóa (ví dụ: chuyển đổi sang số, gán giá trị mặc định nếu không được cung cấp).
        *   Hàm `generateDocs` từ `src/commands/generate` được gọi với các tùy chọn đã chuẩn hóa.
5.  **Phân tích cú pháp:** `program.parse()` được gọi ở cuối tệp. Hàm này sẽ phân tích các đối số dòng lệnh được người dùng cung cấp và kích hoạt hành động tương ứng với lệnh đã khớp.

## Các trường hợp biên / Hạn chế
-   **Tải động (Dynamic Imports):** Lệnh `doctor` sử dụng cú pháp nhập động (`await import(...)`) để tải `src/commands/doctor.ts`. Điều này có nghĩa là module `doctor` chỉ được tải khi lệnh `doctor` được gọi, giúp giảm thời gian khởi tạo cho các lệnh khác.
-   **Chuẩn hóa tùy chọn:** Các tùy chọn cho lệnh `generate` được chuẩn hóa rõ ràng về kiểu dữ liệu (ví dụ: `Number`, `String`, `Boolean`) và có giá trị mặc định được gán nếu người dùng không cung cấp. Điều này đảm bảo rằng `generateDocs` nhận được dữ liệu đầu vào nhất quán.
-   **Hỗ trợ ngôn ngữ:**
    *   Tùy chọn `--language` cho phép người dùng chỉ định ngôn ngữ mong muốn (`en` hoặc `vi`), với mặc định là `en`. Giá trị đầu vào được chuẩn hóa thành "en" hoặc "vi".
    *   Tùy chọn `--vietnamese` là một cờ boolean (`--vietnamese`). Nếu được đặt, nó sẽ chuyển giá trị `true` đến `generateDocs`, có thể được sử dụng để yêu cầu tạo phiên bản tiếng Việt cùng với phiên bản tiếng Anh (hoặc ngôn ngữ chính).
-   **Giá trị mặc định:** Nhiều tùy chọn có giá trị mặc định cứng được định nghĩa trực tiếp trong `cli.ts` (ví dụ: `--output` là "docs", `--max-files` là 8, `--language` là "en").