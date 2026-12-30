# Học tiếng Hàn

Web miễn phí để tự học tiếng Hàn. Hiện có 24 chữ cơ bản: thẻ chữ, giọng đọc, trắc nghiệm, tập viết tay (điện thoại) và tập gõ bàn phím Hàn (máy tính).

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
| `src/writing` | Nét mẫu của từng chữ (`strokes.ts`), chấm nét (`grade.ts`) và khung vẽ |
| `src/typing` | Bàn phím Hàn 2 bộ, ghép chữ khi gõ và màn hình tập gõ |
| `src/speech` | Giọng đọc: từ có file trong `src/audio` thì phát file, còn lại để trình duyệt đọc |
| `tools/voice` | Tạo file giọng đọc bằng Qwen3-TTS (Apache 2.0, giọng Sohee) trên GitHub Actions |
| `src/i18n` | Chữ trên giao diện: Việt, Hàn, Anh |
| `src/pixel` | Mascot bạch tuộc và các biểu tượng pixel |
| `src/theme` | Các chủ đề màu và hoa văn nền |
| `src/pages` | Các màn hình |

Muốn chuyển sang database: viết một bản `ProgressStore` mới rồi thay ở `src/main.tsx`.
