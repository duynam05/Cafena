import crypto from 'crypto';

export class VnpayUtil {
  /**
   * Sắp xếp tham số theo thứ tự alphabet và encode theo chuẩn VNPay v2.1.0
   */
  static sortAndEncodeParams(obj: Record<string, any>): Record<string, string> {
    const sorted: Record<string, string> = {};
    const keys = Object.keys(obj)
      .filter((k) => obj[k] !== undefined && obj[k] !== null && obj[k] !== '')
      .sort();

    for (const key of keys) {
      const encodedKey = encodeURIComponent(key);
      const encodedValue = encodeURIComponent(String(obj[key])).replace(/%20/g, '+');
      sorted[encodedKey] = encodedValue;
    }

    return sorted;
  }

  /**
   * Tạo chuỗi chữ ký HMAC-SHA512 cho VNPay
   */
  static createSignature(params: Record<string, any>, hashSecret: string): {
    signData: string;
    secureHash: string;
    queryString: string;
  } {
    const sorted = this.sortAndEncodeParams(params);
    const signData = Object.entries(sorted)
      .map(([k, v]) => `${k}=${v}`)
      .join('&');

    const hmac = crypto.createHmac('sha512', hashSecret);
    const secureHash = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    const queryString = `${signData}&vnp_SecureHash=${secureHash}`;
    return { signData, secureHash, queryString };
  }

  /**
   * Xác minh chữ ký bảo mật từ VNPay gửi về (Callback / IPN)
   */
  static verifySignature(vnpParams: Record<string, any>, hashSecret: string): boolean {
    const receivedHash = String(vnpParams['vnp_SecureHash'] || '').toLowerCase();
    if (!receivedHash) return false;

    const cleanParams: Record<string, any> = { ...vnpParams };
    delete cleanParams['vnp_SecureHash'];
    delete cleanParams['vnp_SecureHashType'];

    const { secureHash } = this.createSignature(cleanParams, hashSecret);
    return receivedHash === secureHash.toLowerCase();
  }
}
