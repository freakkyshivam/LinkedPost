 
import { describe, it, expect } from 'vitest'
import { encrypt, decrypt, maskKey } from '../src/shared/utils/encrypt-decrypt-key.js'

 
describe('crypto', ()=>{
    it("encrypt and decrypt correctly", ()=>{
        const original = "sk-proj-abc123";
        const userId = "test-123";
        const encrypted = encrypt(original, userId);
        const decrypted = decrypt(encrypted, userId);

        expect(decrypted).toBe(original)
    })

    it("should not decrypted with wrong userId",()=>{
        const encrypted = encrypt('sk-proj-abc123', 'user-123')
        expect(()=> decrypt(encrypted,"wrong-user")).toThrow()
    })

    it("mask key should show first 5 char",()=>{
        expect(maskKey('sk-proj-abc123')).toBe('sk-pr••••••••••')
    })

    
   it('maskKey should handle short keys', () => {
    expect(maskKey('abc')).toBe('••••••••••')
  })
})