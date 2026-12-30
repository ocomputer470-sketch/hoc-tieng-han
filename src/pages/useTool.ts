import { useState } from 'react'
import { useProgress } from '../progress/ProgressContext'
import type { Tool } from '../progress/store'

/**
 * Viết tay hay gõ phím. Người học đã chọn thì theo lựa chọn đó, chưa chọn thì đoán theo cách nhập chính của máy:
 * chuột (máy tính, kể cả laptop cảm ứng) là gõ phím, cảm ứng (điện thoại, máy tính bảng) là viết tay.
 * Chỉ đoán một lần khi mở trang, để màn hình không tự nhảy khi đang tập mà cắm chuột hay gập máy.
 */
export function useTool() {
  const { data, setTool } = useProgress()
  const [guess] = useState<Tool>(() => (window.matchMedia('(hover: hover) and (pointer: fine)').matches ? 'type' : 'hand'))
  return { tool: data.tool ?? guess, chosen: data.tool !== null, setTool }
}
