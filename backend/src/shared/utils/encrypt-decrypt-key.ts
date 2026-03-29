import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";
 

const getDerivedKey = (userId: string) => {
  return crypto.scryptSync(
    process.env.ENCRYPTION_SECRET!,
    userId,   
    32        
  )
}

export const encrypt = (text: string, userId : string): string => {
  const iv = crypto.randomBytes(16);
  const SECRET_KEY = getDerivedKey(userId)
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(SECRET_KEY), iv);

  const encrypted = Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
};

export const decrypt = (encryptedText: string, userId : string): string => {
  const parts = encryptedText.split(":");
    const SECRET_KEY = getDerivedKey(userId)
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted text format");
  }

  const ivHex = parts[0]!;
  const authTagHex = parts[1]!;
  const encryptedHex = parts[2]!;

  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const encrypted = Buffer.from(encryptedHex, "hex");

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    Buffer.from(SECRET_KEY),
    iv,
  );
  decipher.setAuthTag(authTag);

  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString(
    "utf8",
  );
};

export const maskKey = (text: string): string => {
  if (text.length <= 5) return '••••••••••'
  return text.slice(0, 5) + '••••••••••'
}