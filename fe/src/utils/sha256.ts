/**
 * SHA-256 hex (Web Crypto) — dùng để tính mã băm trung thực từ dữ liệu hồ sơ
 * hiện tại (thay vì hiển thị hằng số SHA-256 của chuỗi rỗng như trước đây).
 *
 * Chỉ tính toàn khi có WebCrypto (môi trường https/localhost). Nếu không có,
 * trả về null để UI hiển thị trạng thái "chưa tính được" thay vì hash giả.
 */
export async function sha256Hex(input: string): Promise<string | null> {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle) return null;
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
}
