import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import Anthropic from '@anthropic-ai/sdk';

const groqKey = process.env.GROQ_API_KEY || '';
const anthropicKey = process.env.ANTHROPIC_API_KEY || '';

const SYSTEM_PROMPT = `You are ANVESHA. Generate a concise 3-4 sentence investigative summary for this Karnataka Police case. Include: key facts, accused involvement, current status, and one recommended next investigative step. Cite the FIR number. Be precise and professional.`;

export async function POST(req: NextRequest) {
  try {
    const { caseId } = await req.json();
    if (!caseId) {
      return NextResponse.json({ error: 'caseId is required' }, { status: 400 });
    }

    const caseData = db.getCaseById(caseId);
    if (!caseData) {
      return NextResponse.json({ error: 'Case not found' }, { status: 404 });
    }

    const accused = db.getAccusedForCase(caseId);
    const accusedNames = accused.map(a => `${a.name} (${a.role})`).join(', ');

    // 1. Prioritize Groq API if key is present
    if (groqKey) {
      try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${groqKey}`
          },
          body: JSON.stringify({
            model: 'llama-3.1-8b-instant',
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              { 
                role: 'user', 
                content: `Case Details:\nFIR: ${caseData.fir_number}\nTitle: ${caseData.title}\nDescription: ${caseData.description}\nCrime Type: ${caseData.crime_type}\nDistrict: ${caseData.district}\nStation: ${caseData.station}\nStatus: ${caseData.status}\nAccused Connected: ${accusedNames || 'None logged'}` 
              }
            ],
            temperature: 0.1,
            max_tokens: 300
          })
        });

        if (response.ok) {
          const result = await response.json();
          const summary = result.choices[0]?.message?.content;
          if (summary) {
            return NextResponse.json({ summary });
          }
        }
      } catch (err) {
        console.error('Groq call failed, falling back to Anthropic/Local:', err);
      }
    }

    // 2. Fall back to Anthropic Claude if key is present
    if (anthropicKey) {
      try {
        const anthropic = new Anthropic({
          apiKey: anthropicKey,
        });

        const response = await anthropic.messages.create({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 300,
          system: SYSTEM_PROMPT,
          messages: [
            { 
              role: 'user', 
              content: `Case Details:\nFIR: ${caseData.fir_number}\nTitle: ${caseData.title}\nDescription: ${caseData.description}\nCrime Type: ${caseData.crime_type}\nDistrict: ${caseData.district}\nStation: ${caseData.station}\nStatus: ${caseData.status}\nAccused Connected: ${accusedNames || 'None logged'}` 
            }
          ]
        });

        const summary = response.content[0].type === 'text' ? response.content[0].text : '';
        if (summary) {
          return NextResponse.json({ summary });
        }
      } catch (err) {
        console.error('Anthropic call failed, falling back to Local:', err);
      }
    }

    // 3. Fallback: Local Offline AI summary generator
    const localSummary = `ANVESHA Investigation Summary [FIR: ${caseData.fir_number}]: This case registers a ${caseData.crime_type} offense in ${caseData.district} station limits, currently marked as ${caseData.status.replace(/_/g, ' ')}. Key facts details show ${caseData.description} Accused parties linked include ${accusedNames || 'unregistered suspects'}. Recommended next step: Audit CDR logs for all associated tower dumps near incident location coordinates and verify with financial transaction records.`;

    return NextResponse.json({ summary: localSummary });

  } catch (error: any) {
    console.error('Summary API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
