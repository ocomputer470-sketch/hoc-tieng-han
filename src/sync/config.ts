import type { FirebaseOptions } from 'firebase/app'

/**
 * Cấu hình dự án Firebase. Đây là thông tin công khai, không phải mật khẩu:
 * dữ liệu được bảo vệ bằng firestore.rules.
 * Đặt null thì phần đăng nhập được ẩn, tiến độ chỉ lưu trên trình duyệt.
 */
export const FIREBASE_CONFIG: FirebaseOptions | null = {
  apiKey: 'AIzaSyCNxrV_DNRUy80SJhQnptvXrQalEJGmVUo',
  authDomain: 'hoc-tieng-han-e0571.firebaseapp.com',
  projectId: 'hoc-tieng-han-e0571',
  storageBucket: 'hoc-tieng-han-e0571.firebasestorage.app',
  messagingSenderId: '88611967579',
  appId: '1:88611967579:web:cb911d2a5b7529650e657e',
}
