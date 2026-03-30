import {it,describe, expect} from 'vitest'
import { KeysValidators } from '../src/shared/validators/keys.validator.js'
import { topicValidators } from '../src/shared/validators/topic.validator.js'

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
    console.log(result.error?.issues);
    
    expect(result.error?.issues[0]?.message).toBe('LinkedIn API Key is required')
  })
})