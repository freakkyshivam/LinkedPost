import {it,describe, expect} from 'vitest'
import { KeysValidators } from '../src/shared/validators/v1/keys.validator.js'
import { topicValidators } from '../src/shared/validators/v1/topic.validator.js'
 

describe("keysValidator", ()=>{

    it("should pass with valid data",async ()=>{
        const result = await KeysValidators.safeParseAsync({
            linkedinApiKey : "AZXjedueiujdejbfeiff",
            aiApiKey : "AIza",
            aiProvider : "gemini"
        })
        expect(result.success).toBe(true)
    })

    it("should failed with invalid api provider (Keys - openai, provider-gemini)",async ()=>{
        const result = await KeysValidators.safeParseAsync({
            linkedinApiKey : "AZXjedueiujdejbfeiff",
            aiApiKey : "AIza",
            aiProvider : "openai"
        })
        expect(result.success).toBe(false)
    })

      it('should failed with undefined linkedin key', () => {
    const result = KeysValidators.safeParse({ 
        linkedinApiKey : "",
            aiApiKey : "sk-proj-sxmn",
            aiProvider : "openai"
     })
    expect(result.success).toBe(false)
    
    expect(result.error?.issues[0]?.message).toBe('LinkedIn API Key is required')
  })
})

describe("topicValidator", ()=>{

    it("should passed with valid data", async()=>{
        const result = await topicValidators.safeParseAsync({
            topic_name : "Test",
            expiry_till : 30
        })

        expect(result.success).toBe(true)
    })

    it("should be failed because topic name is undefined", async()=>{
        const result = await topicValidators.safeParseAsync({
            topic_name : "",
            expiry_till : 30
        })

        expect(result.error?.issues[0]?.message).toBe("Topic name is required")
    })

    it("should be failed because expiry till is undefined or wrong input", async()=>{
        const result = await topicValidators.safeParseAsync({
            topic_name : "test",
            expiry_till : -1
        })

        expect(result.error?.issues[0]?.message).toBe("Minimum 1 day")
    })

})