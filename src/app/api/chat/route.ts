import { NextResponse } from 'next/server'
import { ChatService } from '@/services/ai/chat.service'
import { ChatRequestSchema } from '@/schemas/chat.schema'
import { RateLimitMiddleware } from '@/middleware/security/rate-limit.middleware'
import { RequestSizeMiddleware } from '@/middleware/security/request-size.middleware'
import { SecurityAuditService } from '@/services/security/security-audit.service'

export async function POST(req: Request) {
  try {
    // 1. Raw Payload Size Check
    const rawPayload = await req.text()
    const sizeCheck = RequestSizeMiddleware.checkPayloadSize(rawPayload)
    
    if (!sizeCheck.allowed) {
      SecurityAuditService.log('OVERSIZED_PAYLOAD_REJECTED', 'unknown', 'ERROR', { reason: sizeCheck.reason || '' })
      return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
    }

    // 2. IP / Rate Limit Check
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1'
    const sessionId = 'TODO_SESSION_ID' // Ideally extract from auth/headers
    const rateCheck = RateLimitMiddleware.checkAiEndpoint(ip, sessionId)
    
    if (!rateCheck.allowed) {
      SecurityAuditService.log('RATE_LIMIT_VIOLATION', sessionId, 'WARNING', { ip })
      return NextResponse.json(
        { error: 'Rate limit exceeded' }, 
        { status: 429, headers: { 'Retry-After': String(rateCheck.retryAfter || 60) } }
      )
    }

    // 3. Strict Zod Validation
    let parsedJson
    try {
      parsedJson = JSON.parse(rawPayload)
    } catch {
      SecurityAuditService.log('MALFORMED_SCHEMA_REJECTED', sessionId, 'ERROR', { reason: 'Invalid JSON' })
      return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 })
    }

    const validationResult = ChatRequestSchema.safeParse(parsedJson)
    if (!validationResult.success) {
      SecurityAuditService.log('MALFORMED_SCHEMA_REJECTED', sessionId, 'ERROR', { errors: validationResult.error.message })
      return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 })
    }

    const { messages, language, memorySummary } = validationResult.data
    const validMessages = messages as unknown as import('@/types/chat').ChatMessage[];

    // Process chat via AI service (Simulated RAG Pipeline)
    const response = await ChatService.generateResponse(validMessages, { language, existingSummary: memorySummary })
    console.log("[API/CHAT] Final response payload:", JSON.stringify(response, null, 2))

    // Return the response (could be adapted for streaming)
    return NextResponse.json(response)
    
  } catch (error: unknown) {
    console.error('[API/CHAT] API Error:', error)
    
    const errObj = typeof error === 'object' && error !== null ? (error as Record<string, unknown>) : {};
    
    if (errObj.stage) {
      return NextResponse.json(
        { 
          stage: errObj.stage,
          error: typeof errObj.message === 'string' ? errObj.message : 'Unknown orchestration error',
          details: errObj.details
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { error: 'An error occurred during chat processing.', details: typeof errObj.message === 'string' ? errObj.message : String(error) },
      { status: 500 }
    )
  }
}
