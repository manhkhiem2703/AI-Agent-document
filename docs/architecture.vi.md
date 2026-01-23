# Tổng quan Kiến trúc Hệ thống

Dự án "AI Doc Agent" là một công cụ tạo tài liệu tự động dựa trên AI, được thiết kế để phân tích mã nguồn và tạo ra tài liệu ở các cấp độ khác nhau, từ tổng quan kiến trúc đến chi tiết module. Nó sử dụng các mô hình ngôn ngữ lớn (LLM) để hiểu và tóm tắt mã nguồn, đồng thời cung cấp các tính năng như quét dự án, phát hiện module, xếp hạng tệp và quản lý cache.

## 1. Các Thành phần Chính

Hệ thống được tổ chức thành các thành phần logic rõ ràng, mỗi thành phần chịu trách nhiệm cho một tập hợp các chức năng cụ thể:

### 1.1. Giao diện Dòng lệnh (CLI) (`src/cli.ts`)

*   **Mục đích:** Là điểm khởi chạy chính của ứng dụng, xử lý các lệnh và tùy chọn do người dùng cung cấp.
*   **Chức năng:**
    *   Định nghĩa và phân tích các lệnh như `doctor` (kiểm tra môi trường) và `generate` (tạo tài liệu).
    *   Hỗ trợ nhiều tùy chọn cho lệnh `generate`, bao gồm chọn phạm vi (kiến trúc, module, tất cả), giới hạn tệp/ký tự, lọc module, và ngôn ngữ tài liệu.
    *   Sử dụng thư viện `commander` để xử lý CLI.

### 1.2. Quản lý Cấu hình (`src/config/env.ts`)

*   **Mục đích:** Quản lý các biến môi trường cần thiết cho ứng dụng.
*   **Chức năng:** Tải các biến môi trường như `OPENAI_API_KEY` và `MODEL` (mặc định là `gpt-4.1-mini`) từ tệp `.env` hoặc môi trường hệ thống.

### 1.3. Lệnh Doctor (`src/commands/doctor.ts`)

*   **Mục đích:** Kiểm tra môi trường và khả năng kết nối với API OpenAI.
*   **Chức năng:**
    *   Kiểm tra phiên bản Node.js và nền tảng hệ điều hành.
    *   Xác minh sự tồn tại của `OPENAI_API_KEY`.
    *   Kiểm tra khả năng truy cập API OpenAI bằng cách thử gọi một API cơ bản (`client.models.retrieve`).
    *   Cung cấp phản hồi rõ ràng về tình trạng môi trường và kết nối API.

### 1.4. Lệnh Generate (Trình điều phối Chính) (`src/commands/generate.ts`)

*   **Mục đích:** Là thành phần trung tâm, điều phối toàn bộ quá trình tạo tài liệu.
*   **Chức năng:**
    *   Thu thập các tệp cần phân tích, có thể dựa trên các thay đổi từ Git (`--since`) hoặc quét toàn bộ dự án.
    *   Xếp hạng các tệp để ưu tiên các tệp quan trọng hơn cho LLM.
    *   Xây dựng "payload" (mã nguồn được chọn lọc) để gửi đến LLM, có tính đến giới hạn `maxFiles` và `maxChars`.
    *   Gọi các bộ phân tích để tạo tài liệu kiến trúc và/hoặc module.
    *   Sử dụng hệ thống cache để tránh tạo lại tài liệu đã có.
    *   Hỗ trợ tạo tài liệu song ngữ (tiếng Anh và tiếng Việt) hoặc chỉ một ngôn ngữ.
    *   Ghi tài liệu Markdown đã tạo ra vào thư mục đích.

### 1.5. Hệ thống Quét và Xử lý Tệp (`src/scanner/*`)

*   **Mục đích:** Tìm kiếm, đọc và tổ chức các tệp mã nguồn của dự án.
*   **Các thành phần con:**
    *   `src/git/gitUtils.ts`: Lấy danh sách các tệp đã thay đổi kể từ một commit cụ thể bằng lệnh `git diff`.
    *   `src/scanner/contentReader.ts`: Đọc nội dung của một tệp cụ thể.
    *   `src/scanner/fileRanker.ts`: Xếp hạng các tệp dựa trên độ quan trọng của chúng (ví dụ: các tệp `controller`, `service`, `index`, `config` được ưu tiên cao hơn) để cung cấp cho LLM những thông tin phù hợp nhất trước.
    *   `src/scanner/fileScanner.ts` (Giả định): Chịu trách nhiệm quét toàn bộ dự án để thu thập tất cả các tệp mã nguồn đủ điều kiện.
    *   `src/scanner/moduleDetector.ts` (Giả định): Chịu trách nhiệm nhóm các tệp thành các module hoặc tính năng logic dựa trên cấu trúc dự án.

### 1.6. Bộ phân tích Tài liệu (`src/analyzers/*`)

*   **Mục đích:** Tương tác với LLM để tạo ra tài liệu theo các định dạng và mục đích cụ thể.
*   **Các thành phần con:**
    *   `src/analyzers/architecture.ts`: Tạo tài liệu tổng quan kiến trúc dựa trên cấu trúc thư mục và mã nguồn được cung cấp.
    *   `src/analyzers/modules.ts`: Tạo tài liệu chi tiết cho từng module, bao gồm mục đích, trách nhiệm, các tệp chính, luồng thực thi và các trường hợp/hạn chế đặc biệt.
    *   Cả hai bộ phân tích đều nhận tham số `language` để hướng dẫn LLM tạo tài liệu bằng tiếng Anh hoặc tiếng Việt.

### 1.7. Tương tác với LLM (`src/llm/openaiClient.ts` - Giả định)

*   **Mục đích:** Là cầu nối để gửi các yêu cầu tạo tài liệu tới OpenAI API và nhận về kết quả.
*   **Chức năng (giả định):**
    *   Chứa hàm `askLLM` để gửi `prompt` đến mô hình ngôn ngữ lớn.
    *   Xử lý các thông số API như `openaiKey` và `model`.

### 1.8. Hệ thống Cache (`src/cache/docCache.ts`)

*   **Mục đích:** Lưu trữ tài liệu đã tạo để tránh gọi lại LLM cho các yêu cầu giống hệt nhau, giúp tiết kiệm thời gian và chi phí.
*   **Chức năng:**
    *   Tạo khóa cache SHA-1 dựa trên loại tài liệu (kiến trúc/module), tên, danh sách tệp và payload mã nguồn.
    *   Đọc và ghi nội dung tài liệu vào thư mục cache (`.ai-doc-cache`).

### 1.9. Hệ thống Ghi Tài liệu (`src/writers/markdownWriter.ts` - Giả định)

*   **Mục đích:** Ghi tài liệu Markdown đã tạo ra vào hệ thống tệp.
*   **Chức năng (giả định):** Tạo thư mục đầu ra nếu chưa tồn tại và ghi nội dung tài liệu vào tệp `.md` mong muốn.

## 2. Luồng Hoạt động Chính (Lệnh `generate`)

1.  **Khởi tạo:** CLI (`src/cli.ts`) phân tích lệnh `generate` và các tùy chọn.
2.  **Thu thập Tệp:**
    *   Nếu tùy chọn `--since` được cung cấp, `src/git/gitUtils.ts` sẽ lấy danh sách các tệp đã thay đổi.
    *   Nếu không, `src/scanner/fileScanner.ts` (giả định) sẽ quét toàn bộ dự án để lấy tất cả các tệp.
3.  **Xếp hạng Tệp:** `src/scanner/fileRanker.ts` sắp xếp các tệp theo mức độ quan trọng.
4.  **Tạo Tài liệu Kiến trúc (nếu được yêu cầu):**
    *   `src/commands/generate.ts` xây dựng cây thư mục và payload mã nguồn từ các tệp đã xếp hạng (giới hạn bởi `maxFiles`, `maxChars`).
    *   Nó kiểm tra cache bằng `src/cache/docCache.ts`.
    *   Nếu không có trong cache, `src/analyzers/architecture.ts` sẽ được gọi để tạo tài liệu kiến trúc bằng cách gửi `prompt` đến LLM (`src/llm/openaiClient.ts`).
    *   Kết quả được ghi vào cache và sau đó được ghi ra tệp (`architecture.md` hoặc `architecture.vi.md`) bởi `src/writers/markdownWriter.ts` (giả định).
    *   Nếu yêu cầu tạo phiên bản tiếng Việt và tài liệu gốc là tiếng Anh, một lệnh dịch bổ sung sẽ được gửi tới LLM.
5.  **Tạo Tài liệu Module (nếu được yêu cầu):**
    *   `src/scanner/moduleDetector.ts` (giả định) phát hiện các module trong dự án.
    *   Đối với mỗi module (có thể bị giới hạn bởi `maxModules` hoặc chỉ định cụ thể bằng `--module`):
        *   Tạo danh sách tệp của module và payload mã nguồn từ các tệp đã xếp hạng.
        *   Kiểm tra cache.
        *   Nếu không có trong cache, `src/analyzers/modules.ts` sẽ tạo tài liệu module bằng cách gửi `prompt` đến LLM.
        *   Kết quả được ghi vào cache và sau đó được ghi ra tệp (ví dụ: `modules/myModule.md`).
        *   Tương tự như tài liệu kiến trúc, quá trình dịch sang tiếng Việt (nếu yêu cầu) cũng được thực hiện.
6.  **Hoàn thành:** Thông báo hoàn thành quá trình tạo tài liệu.

## 3. Giả định

*   `src/scanner/fileScanner.ts`: Giả định module này tồn tại và cung cấp chức năng quét tất cả các tệp mã nguồn trong dự án.
*   `src/scanner/moduleDetector.ts`: Giả định module này tồn tại và có khả năng phân tích danh sách tệp để nhóm chúng thành các module logic.
*   `src/llm/openaiClient.ts`: Giả định module này cung cấp hàm `askLLM` để tương tác với OpenAI API và các hàm liên quan để xử lý yêu cầu/phản hồi LLM.
*   `src/writers/markdownWriter.ts`: Giả định module này cung cấp hàm `writeDoc` để ghi nội dung Markdown vào một tệp trên đĩa.