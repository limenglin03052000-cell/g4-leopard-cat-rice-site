# 土地上的鄰居｜石虎、人與農業的共存之路

**V14 — triển khai khung triển lãm 策展腳本 V0.1 trên nhánh `neighbors-exhibition-v01`, dựa trên V13.**

## Chạy website

Website tĩnh, không cần build, API hoặc thư viện bên ngoài.

```sh
python3 -m http.server 8000
```

Mở http://localhost:8000. Có thể mở trực tiếp `index.html`; cần internet để truy cập các nguồn bên ngoài.

## Sửa đúng phần

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Mở màn và năm mục lục V13; V14 chỉ sửa tên 展區 04 và thêm liên kết phụ đến 序言 / 關於本展. |
| `exhibit-intro.html` | 展覽序言 |
| `exhibit-cat.html` | 01 認識石虎 |
| `exhibit-land.html` | 02 同一片土地 |
| `exhibit-risk.html` | 03 生存的難題 |
| `exhibit-coexist.html` | 04 田間的共存 |
| `exhibit-future.html` | 05 未來的選擇 |
| `exhibit-sources.html` | 關於本展, nguồn và nguyên tắc sử dụng dữ liệu |
| `css/rooms.css` | Hệ thiết kế chung của các trang bên trong; màu riêng ở đầu tệp, breakpoint ở cuối tệp. |
| `js/rooms.js` | Tương tác nhận diện, địa lý,棲地, canh tác, vai trò; menu và chữ lớn. |
| `css/index-links.css` | Hai liên kết phụ của mục lục. |
| `css/style.css`, `js/exhibition.js`, `data/content.js` | Tệp V13 giữ nguyên để bảo toàn mở màn; nội dung tương tác mới nằm trong từng trang HTML, không đọc dữ liệu cũ. |
| `images/` | Ảnh V13 với nguồn, giấy phép và chú thích; thay ảnh và cập nhật nguồn tại 關於本展 cùng lúc. |

Mỗi trang có `story-block` với ID cố định theo số mục kịch bản (ví dụ `s4-3`). Các lựa chọn tương tác sử dụng `data-interactive`, `data-choice` và `data-panel`. Không cần sửa JavaScript khi thay nội dung hoặc ảnh trong một bảng tương tác, miễn giữ quan hệ giữa ID, nút và bảng.

## Những việc cần chốt trước khi công bố

- Xác nhận tên chính thức học phần, giảng viên, phân công nhóm, thông tin nông trại và các nguồn.
- Chứng nhận hiện hành, chi phí, sản lượng, doanh thu, trợ cấp và dữ liệu giám sát riêng của 鹿光米農場 vẫn là 待查證. Số liệu Nam Đầu được ghi rõ thời điểm và phạm vi, không suy diễn hiệu quả nông trại.
- Thay ảnh minh họa bằng ảnh có quyền sử dụng của nông trường, người sản xuất, 鴨間稻, 日曬米, sản phẩm và hoạt động 食農教育. Có liên kết đến nguồn ảnh thực địa chính thức, không sao chép khi chưa xác nhận quyền.
- Bản đồ trong trang 02 là sơ đồ địa lý khái niệm, không phải lớp GIS/địa giới chính xác; có liên kết đến bản đồ phân bố của cơ quan chức năng.
- Chưa công bố lên Pages hoặc thay đổi main.

## Kiểm thử

```sh
python tests/check-static.py       # yêu cầu lxml
node tests/check-interactions.cjs  # fixture mô phỏng sự kiện, không cần thư viện
node --check js/rooms.js
node --check js/exhibition.js
```

Kiểm tra trình duyệt thật (cần Playwright và Chromium đã cài, server đang chạy):

```sh
EXHIBIT_URL=http://127.0.0.1:8000 node tests/check-rooms.cjs
```

Tùy chọn `CHROMIUM_PATH` nếu Chromium không do Playwright cài. Bài kiểm tra bao phủ desktop, iPad, điện thoại, menu, chế độ chữ lớn, liên kết và các nút tương tác. Lưu ý: môi trường tạo V14 không có Chromium thực thi, nên chưa chạy được bộ kiểm thử trình duyệt này. Đã chạy kiểm thử cấu trúc và fixture JavaScript.

Website không gửi dữ liệu tương tác ra ngoài. Chế độ chữ lớn lưu trong trình duyệt; các nội dung tương tác vẫn hiển thị khi tắt JavaScript. Trang mở màn tiếp tục tôn trọng thiết lập giảm chuyển động.
