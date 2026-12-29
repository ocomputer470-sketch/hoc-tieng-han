// File giọng đọc tạo bằng tools/voice. Tên file là mã Unicode của từng âm tiết, ví dụ 커피 là cee4-d53c.mp3.
const files = import.meta.glob<string>('../audio/*.mp3', { eager: true, query: '?url', import: 'default' })

const fileName = (text: string) => [...text].map((c) => c.charCodeAt(0).toString(16)).join('-')

/** Địa chỉ file ghi sẵn của một từ, hoặc undefined nếu từ đó để máy đọc. */
export const recordingOf = (text: string): string | undefined => files[`../audio/${fileName(text)}.mp3`]
