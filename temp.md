# The 4 buttons you'll use
## ButtonShortcutWhat it does
* ▶ Continue - F5 - Run until next breakpoint 
* Step Over - F10 - Run next line, stay in current function
* Step Into- F11 - Jump inside the function being called
* Step Out - Shift+F11 - Finish current function, go back up


1. What happens if request is valid?       → expect 200
2. What happens if token is missing?       → expect 401
3. What happens if token is expired?       → expect 401
4. What happens if body is invalid?        → expect 400
5. What happens if resource not found?     → expect 404

# Super test Basic

```js
// make a request
const res = await request(app).get('/api/auth/google')

// check status
expect(res.status).toBe(302)

// check body
expect(res.body.success).toBe(true)

// send cookie
request(app).get('/route').set('Cookie', `access_token=${token}`)

// send body
request(app).post('/route').send({ name: 'test' })
```
---

# Vitest basic

```js
describe('group name', () => {
  beforeAll(() => { /* runs once before all tests */ })
  beforeEach(() => { /* runs before each test */ })

  it('test name', async () => {
    // arrange → act → expect
  })
})
```

---

1. requireToken.test.ts
 ❌ no token → 401
❌ no sid cookie → 401
❌ expired token → 401 "Token expired"
❌ invalid token → 401 "Invalid token"
✅ valid token + valid session → next() called

2. keys.routes.test.ts
❌ no token → 401
❌ wrong ai key prefix → 400
❌ empty linkedin key → 400
✅ valid keys → 200
✅ update single key → 200

3. topics.routes.test.ts
❌ no token → 401
❌ empty topic name → 400
❌ expiry less than 1 → 400
✅ valid topic → 201
✅ get all topics → 200
✅ delete topic → 200

4. refreshToken.test.ts
❌ no sid → 401
❌ expired session → 401
✅ valid session → 200 + new cookies set