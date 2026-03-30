import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'

describe("GET /api/auth/google",()=>{
    
    it('should redirect to google', async ()=>{
        const res = await request(app).get('/api/auth/google');
        expect(res.status).toBe(302);
        expect(res.headers.location).toContain("accounts.google.com")
    })
})