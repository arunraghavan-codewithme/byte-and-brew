import { GoogleGenAI } from '@google/genai'

process.loadEnvFile('.env.local')

const apiKey = process.env.GEMINI_API_KEY
if (!apiKey) {
  throw new Error('GEMINI_API_KEY is missing from .env.local')
}

const ai = new GoogleGenAI({ apiKey })

// List every model this key can use to generate text
const pager = await ai.models.list()
console.log('Models available to your key:\n')
for await (const model of pager) {
  if (model.supportedActions?.includes('generateContent')) {
    console.log(`- ${model.name?.replace('models/', '')}   (${model.displayName})`)
  }
}