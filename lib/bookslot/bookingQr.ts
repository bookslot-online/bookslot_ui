import QRCode from "qrcode";

export function bookingQrMatrix(text: string): { size: number; dark: boolean[][] } {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const dark: boolean[][] = [];
  for (let row = 0; row < size; row++) {
    const line: boolean[] = [];
    for (let col = 0; col < size; col++) {
      line.push(Boolean(qr.modules.get(row, col)));
    }
    dark.push(line);
  }
  return { size, dark };
}
