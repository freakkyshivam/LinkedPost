import crypto from 'crypto'

export const generateOtp = (length = 6): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' 
  return Array.from(crypto.randomBytes(length))
    .map(byte => chars[byte % chars.length])
    .join('')
}