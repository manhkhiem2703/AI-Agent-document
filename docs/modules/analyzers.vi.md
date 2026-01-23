# analyzers

## Purpose
Mô-đun `analyzers` có trách nhiệm chính là tạo ra các tài liệu tự động dựa trên mã nguồn và cấu trúc dự án bằng cách sử dụng một Mô hình Ngôn ngữ Lớn (LLM). Cụ thể, nó cung cấp các chức năng để tạo tài liệu tổng quan kiến trúc và tài liệu chi tiết cho từng mô-đun hoặc tính năng cụ thể.

## Responsibilities
Mô-đun này đảm nhận các trách nhiệm sau:
*   **Tạo tài liệu tổng quan kiến trúc**: Dựa trên cấu trúc cây dự án và nội dung các tệp mã nguồn, nó tạo ra một cái nhìn tổng thể về kiến trúc của dự án.
*   **Tạo tài liệu mô-đun/tính năng**: Cung cấp khả năng tạo tài liệu chi tiết cho một mô-đun hoặc tính năng cụ thể, bao gồm mục đích, trách nhiệm, các tệp chính và luồng thực thi.
*   **Tương tác với LLM**: Chuẩn bị các `prompt` (lời nhắc) phù hợp và gửi chúng đến dịch vụ LLM thông qua hàm `askLLM` để nhận về nội dung tài liệu đã được tạo.
*   **Hỗ trợ đa ngôn ngữ**: Cho phép lựa chọn ngôn ngữ tài liệu đầu ra là tiếng Anh hoặc tiếng Việt.

## Main Files

*   `src/analyzers/architecture.ts`: Chứa hàm `generateArchitectureDoc`. Hàm này nhận vào cấu trúc cây dự án (`tree`), nội dung các tệp (`files`) và ngôn ngữ mong muốn (`language`) để tạo ra tài liệu tổng quan về kiến trúc của dự án. Nó xây dựng một `prompt` với các quy tắc và mục tiêu cụ thể, sau đó gửi `prompt` này tới LLM thông qua `askLLM`.
*   `src/analyzers/modules.ts`: Chứa hàm `generateModuleDocs`. Hàm này nhận vào tên mô-đun (`moduleName`), danh sách tệp liên quan (`fileList`), mã nguồn (`sourceCode`) và ngôn ngữ mong muốn (`language`) để tạo tài liệu chi tiết cho một mô-đun cụ thể. Tương tự như trên, nó xây dựng một `prompt` dựa trên cấu trúc tài liệu mong muốn và gửi tới LLM.

## Execution Flow

Cả hai hàm trong mô-đun `analyzers` đều theo một luồng thực thi tương tự:
1.  Người dùng gọi hàm mong muốn (`generateArchitectureDoc` hoặc `generateModuleDocs`) với các tham số đầu vào cần thiết (ví dụ: cấu trúc dự án, mã nguồn, tên mô-đun, ngôn ngữ).
2.  Hàm xây dựng một `prompt` dạng chuỗi (string) dựa trên các tham số đầu vào và các quy tắc định sẵn (ví dụ: quy tắc về việc "mã nguồn là nguồn chân lý duy nhất", "không phát minh tính năng", "ngôn ngữ tài liệu").
3.  `prompt` này sau đó được truyền đến hàm `askLLM` (được nhập từ `../llm/openaiClient`). Hàm `askLLM` chịu trách nhiệm giao tiếp với dịch vụ LLM bên ngoài và nhận kết quả phản hồi.
4.  Kết quả trả về từ `askLLM` (nội dung tài liệu đã được tạo, ở định dạng Markdown) sẽ là giá trị trả về của hàm `generateArchitectureDoc` hoặc `generateModuleDocs`.

## Edge Cases / Constraints

*   **Phụ thuộc vào LLM**: Chất lượng và sự chính xác của tài liệu tạo ra phụ thuộc hoàn toàn vào khả năng của Mô hình Ngôn ngữ Lớn được sử dụng thông qua `askLLM`.
*   **Đầu vào**: Chất lượng tài liệu cũng phụ thuộc vào sự đầy đủ và chính xác của các thông tin đầu vào được cung cấp (ví dụ: `tree`, `files`, `sourceCode` và `fileList`).
*   **Định dạng đầu ra**: Tài liệu luôn được tạo ra ở định dạng Markdown.
*   **Hỗ trợ ngôn ngữ**: Hiện tại chỉ hỗ trợ tạo tài liệu bằng tiếng Anh (`en`) hoặc tiếng Việt (`vi`).
*   **Không phát minh tính năng**: Các hàm được xây dựng với quy tắc rõ ràng là "Không phát minh tính năng" (Do NOT invent features), đảm bảo tài liệu chỉ phản ánh những gì có trong mã nguồn.