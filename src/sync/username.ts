// Firebase chỉ nhận email và mật khẩu, nên tên đăng nhập được ghép thành một địa chỉ không có thật.
// example.com là tên miền dành riêng để làm ví dụ, không thư nào gửi tới được. Đổi đuôi này là mất đăng nhập cũ.
const SUFFIX = '@hoc-tieng-han.example.com'

/** Dùng cho thuộc tính pattern của ô nhập: 3 đến 20 chữ không dấu, số, gạch ngang hoặc gạch dưới. */
export const NAME_PATTERN = '\\s*[A-Za-z0-9_\\-]{3,20}\\s*'

/** Không phân biệt hoa thường, vì bàn phím điện thoại hay tự viết hoa chữ đầu. */
export const emailOf = (name: string) => name.trim().toLowerCase() + SUFFIX
export const nameOf = (email: string | null) => (email ?? '').replace(SUFFIX, '')
