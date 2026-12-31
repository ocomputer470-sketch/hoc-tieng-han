import type { FirebaseOptions } from 'firebase/app'

/**
 * Cấu hình dự án Firebase. Đây là thông tin công khai, không phải mật khẩu:
 * dữ liệu được bảo vệ bằng firestore.rules.
 * Còn null thì phần đăng nhập được ẩn, tiến độ chỉ lưu trên trình duyệt.
 */
export const FIREBASE_CONFIG: FirebaseOptions | null = null
