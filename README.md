# Học tiếng Hàn

Web miễn phí để tự học tiếng Hàn. Giai đoạn 1: 24 chữ cơ bản, có thẻ chữ, giọng đọc và trắc nghiệm.

Web chạy tại https://ocomputer470-sketch.github.io/hoc-tieng-han/ và tự cập nhật mỗi khi nhánh `main` thay đổi.

## Chạy trên máy

Cần Node.js 22 trở lên.

```
npm install
npm run dev
npm test
```

## Các phần chính

| Thư mục | Nội dung |
| --- | --- |
| `src/content` | Dữ liệu chữ và bài học. ID của chữ là cố định, không đổi |
| `src/progress` | Lưu tiến độ. `store.ts` là lớp trung gian, `browserStore.ts` lưu trên trình duyệt |
| `src/quiz` | Tạo câu hỏi trắc nghiệm |
| `src/speech` | Giọng đọc của trình duyệt |
| `src/i18n` | Chữ trên giao diện: Việt, Hàn, Anh |
| `src/pixel` | Mascot bạch tuộc và các biểu tượng pixel |
| `src/theme` | Các chủ đề màu và hoa văn nền |
| `src/pages` | Các màn hình |

Muốn chuyển sang database: viết một bản `ProgressStore` mới rồi thay ở `src/main.tsx`.
