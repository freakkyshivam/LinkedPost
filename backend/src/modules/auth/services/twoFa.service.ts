import { generateSecret, generateURI, verify } from "otplib";
import QRCode from "qrcode";
import crypto from "node:crypto";

export const generateTwoFactorSecret = async (email: string) => {
  const secret = generateSecret();

  const uri = generateURI({
    issuer: "LinkedPost",
    label: email,
    secret,
  });

  const qrCodeUrl = await QRCode.toDataURL(uri);

  return { secret, qrCodeUrl };
};

export const verifyTwoFactorToken = async (secret: string, token: string) => {
  const result = await verify({secret, token});
  return result.valid;
};

export function generateBackupCode() {
  const code = crypto.randomBytes(6).toString("hex").toUpperCase();
  return `${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8, 12)}`;
}