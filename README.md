# 土地上的鄰居｜石虎、人與農業的共存之路
**V01 — bản nhánh độc lập để cùng rà soát nội dung.**

## Chạy website
Không có dependencies, không cần build hay API. Mở `index.html` trực tiếp hoặc phục vụ qua HTTP:
`python3 -m http.server 8000` rồi truy cập http://localhost:8000 .

## Sửa nội dung
- `index.html`: kịch bản chính (phồn thể), bố cục 5 chương, nguồn và ảnh.
- `data/content.js`: nội dung tương tác (nhận dạng, địa lý, môi trường, canh tác, vai trò).
- `css/style.css`: hệ màu, typography, bố cục responsive, chế độ chữ lớn.
- `js/exhibition.js`: điều khiển tương tác, menu, chuyển cảnh, chế độ chữ lớn.
- `images/`: 4 ảnh có nguồn & ghi công ở cuối triển lãm; ảnh minh họa không được mô tả là cảnh thật ở 鹿光米農場.

## Chốt sau V01
1. Đọc và duyệt lại toàn bộ kịch bản, tên triển lãm, danh sách thành viên.
2. Xác minh hiệu lực chứng nhận hiện tại, tình hình chi phí, thu nhập, trợ cấp và dữ liệu quan sát石虎 ở chính nông trại. Không lấy dữ liệu vùng Nam Đầu làm bằng chứng cho một nông trại.
3. Thay ảnh minh họa bằng ảnh thực địa đã được phép sử dụng. Nguồn báo cáo chính thức về 鹿光米 có liên kết trong chương 04, chưa sao chép ảnh trong đó.
4. Cân nhắc thêm bản đồ địa lý chuẩn có nguồn; phần địa lý V01 là sơ đồ tỷ lệ khái niệm, không phải bản đồ phân bố.
5. Nội dung hỗ trợ bằng AI được ghi rõ cuối trang. Không có video/âm nhạc AI, chatbot, theo dõi cá nhân hay thanh toán.
6. Nhánh riêng để rà soát, chưa triển khai Pages. Chỉ đổi website của nhóm khi mọi người chốt nội dung và cách triển khai.

## Kiểm thử
Trang tĩnh chạy offline. Có thể mở các liên kết nguồn khi có internet. Tương tác không gửi dữ liệu đi; lựa chọn chữ lớn lưu trong trình duyệt. Tôn trọng thiết lập giảm chuyển động.
