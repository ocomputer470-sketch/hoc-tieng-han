# Học tiếng Hàn

Web miễn phí để tự học tiếng Hàn. Trang chủ là bản đồ phiêu lưu, mỗi vùng là một phần của lộ trình. Hiện có 24 chữ cơ bản: thẻ chữ, giọng đọc, trắc nghiệm, tập viết tay (điện thoại) và tập gõ bàn phím Hàn (máy tính). Thuộc chữ thì rèn được đồ ở xưởng rèn, có đủ đồ cơ bản thì sang được các vùng khác.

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
| `src/map` | Bản đồ ở trang chủ. Tranh nền tách riêng, vị trí các vùng ở `layouts.ts` |
| `tools/ban-do` | Mã vẽ tranh nền của bản đồ |
| `src/forge` | Xưởng rèn chữ: món đồ (`items.ts`), kho đồ (`bag.ts`), câu hỏi (`asks.ts`), nơi tìm công thức (`sites.ts`). ID của món là cố định, không đổi |
| `src/progress` | Lưu tiến độ. `store.ts` là lớp trung gian, `browserStore.ts` lưu trên trình duyệt |
| `src/sync` | Đăng nhập bằng tên, mật khẩu và khớp tiến độ giữa các máy qua Firebase. Cấu hình ở `config.ts` |
| `src/quiz` | Tạo câu hỏi trắc nghiệm |
| `src/writing` | Nét mẫu của từng chữ (`strokes.ts`), chấm nét (`grade.ts`) và khung vẽ |
| `src/typing` | Bàn phím Hàn 2 bộ, ghép chữ khi gõ và màn hình tập gõ |
| `src/speech` | Giọng đọc: từ có file trong `src/audio` thì phát file, còn lại để trình duyệt đọc |
| `tools/voice` | Tạo file giọng đọc bằng Qwen3-TTS (Apache 2.0, giọng Sohee) trên GitHub Actions |
| `src/i18n` | Chữ trên giao diện: Việt, Hàn, Anh |
| `src/pixel` | Mascot bạch tuộc và các biểu tượng pixel |
| `src/theme` | Các chủ đề màu và hoa văn nền |
| `src/pages` | Các màn hình |

## Khớp tiến độ giữa các máy

Tiến độ luôn lưu trên trình duyệt trước, nên không đăng nhập hoặc mất mạng vẫn học được. Khi đăng nhập, `src/sync/sync.ts` so máy này với tài khoản rồi gộp hai bên, không ghi đè. Quyền truy cập nằm ở `firestore.rules`; sửa file này thì phải dán lại vào Firebase Console, phần Firestore, thẻ Rules.

Chạy thử với Firebase giả lập (cần Java): `npx firebase-tools emulators:start --project demo-hangul`, rồi `VITE_EMULATOR=1 npm run dev`.
