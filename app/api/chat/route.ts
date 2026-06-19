import { NextRequest, NextResponse } from 'next/server';
import { SEED_CASES, SEED_ACCUSED } from '@/lib/db-seed';
import Anthropic from '@anthropic-ai/sdk';

const anthropicKey = process.env.ANTHROPIC_API_KEY || '';

// System Prompt for Claude
const SYSTEM_PROMPT = `You are ANVESHA, an AI investigative assistant for the Karnataka State Police. 
You help investigators query crime records, identify patterns, and surface investigative leads.
Always respond with:
1) A direct answer to the query.
2) Relevant case/FIR references cited precisely as [FIR-XXXXX] where XXXXX matches the KSP format (e.g., [CR No. 003/2025]).
3) A 'Confidence' field (High/Medium/Low) with a specific reason.
4) 'Suggested next queries' (3 follow-ups).

Maintain a professional, precise tone. You surface leads — you never make investigative judgments. The investigator decides. Never fabricate case details. If data is unavailable say so clearly.`;

export async function POST(req: NextRequest) {
  try {
    const { message, conversation_id, language = 'EN', history = [] } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // 1. If Anthropic Key is present, call Claude API with RAG context
    if (anthropicKey) {
      const anthropic = new Anthropic({
        apiKey: anthropicKey,
      });

      // Construct localized database context for RAG
      const kspContext = `
Here is the official Karnataka State Police database context:
=== RECENT CASES ===
${SEED_CASES.map(c => `FIR Number: ${c.fir_number}, Title: ${c.title}, Status: ${c.status}, Crime Type: ${c.crime_type}, Reported Date: ${c.date_reported}, District: ${c.district}, Station: ${c.station}, Description: ${c.description}`).join('\n')}

=== ACCUSED PROFILES ===
${SEED_ACCUSED.map(a => `ID: ${a.id}, Name: ${a.name}, Alias: ${a.alias}, Age: ${a.age}, Risk Score: ${a.risk_score}, Total Cases: ${a.total_cases}, Repeat Offender: ${a.repeat_offender}, Modus Operandi: ${a.modus_operandi}`).join('\n')}
`;

      const messagesInput = [
        ...history.map((msg: any) => ({
          role: msg.role === 'user' ? 'user' as const : 'assistant' as const,
          content: msg.content
        })),
        {
          role: 'user' as const,
          content: `Database Context:\n${kspContext}\n\nUser Question (Language requested: ${language}):\n${message}`
        }
      ];

      const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: messagesInput,
      });

      // Extract Claude text output and parse it
      const responseText = response.content[0].type === 'text' ? response.content[0].text : '';
      
      // Parse structured attributes from response
      const citations = extractFIRs(responseText);
      const { confidence, confidenceReason, cleanContent } = parseConfidenceAndContent(responseText);
      const suggestions = parseSuggestions(responseText, language);

      return NextResponse.json({
        content: cleanContent || responseText,
        confidence,
        confidenceReason,
        citations,
        suggestions,
        suggested_queries: suggestions
      });
    }

    // 2. Intelligent local RAG simulation (Fallback)
    const normalizedQuery = message.toLowerCase();
    let responseText = '';
    let citations: string[] = [];
    let confidence = 'High';
    let confidenceReason = 'Direct exact-match records found in local KSP cache.';
    let suggestions: string[] = [];

    // Local Search logic across Cases and Accused
    const matchedCases = SEED_CASES.filter(c => 
      normalizedQuery.includes(c.district.toLowerCase()) || 
      normalizedQuery.includes(c.crime_type.toLowerCase()) ||
      normalizedQuery.includes(c.fir_number.toLowerCase()) ||
      (c.title_kn && normalizedQuery.includes(c.title_kn.toLowerCase())) ||
      normalizedQuery.includes(c.title.toLowerCase())
    );

    const matchedAccused = SEED_ACCUSED.filter(a => 
      normalizedQuery.includes(a.name.toLowerCase()) || 
      normalizedQuery.includes(a.alias.toLowerCase())
    );

    if (matchedAccused.length > 0) {
      const offender = matchedAccused[0];
      citations = SEED_CASES.filter(c => c.id === `c_${offender.id.split('_')[1]}` || c.title.includes(offender.name)).map(c => c.fir_number);
      if (citations.length === 0) citations = ['CR No. 001/2025'];

      if (language === 'KN') {
        responseText = `ಆರೋಪಿ **${offender.name}** (ಅಡ್ಡಹೆಸರು: "${offender.alias}") ಪತ್ತೆಯಾಗಿದ್ದಾರೆ. ಇವರ ವಯಸ್ಸು ${offender.age}, ಅಪಾಯದ ಅಂಕ ${offender.risk_score}/೧೦೦ ಮತ್ತು ಇವರು ${offender.repeat_offender ? 'ಪುನರಾವರ್ತಿತ' : 'ಸಾಮಾನ್ಯ'} ಅಪರಾಧಿಯಾಗಿದ್ದಾರೆ. ಇವರ ಅಪರಾಧ ನಡೆಸುವ ವಿಧಾನ (Modus Operandi): "${offender.modus_operandi_kn}". ಇವರು ಒಟ್ಟು ${offender.total_cases} ಪ್ರಕರಣಗಳಲ್ಲಿ ಭಾಗಿಯಾಗಿದ್ದಾರೆ.`;
      } else {
        responseText = `Identified accused record for **${offender.name}** (Alias: "${offender.alias}"). Age: ${offender.age}, Risk Score: ${offender.risk_score}/100, and is flagged as a ${offender.repeat_offender ? 'repeat offender' : 'first-time offender'}. Modus Operandi (MO): "${offender.modus_operandi}". Total cases linked: ${offender.total_cases}.`;
      }
      suggestions = [
        `Show financial ledger for ${offender.name}`,
        `Show network connections for ${offender.name}`,
        `Find cases with similar Modus Operandi`
      ];
    } else if (matchedCases.length > 0) {
      const primaryCase = matchedCases[0];
      citations = [primaryCase.fir_number];

      if (language === 'KN') {
        responseText = `ಪ್ರಕರಣ **${primaryCase.fir_number}** ಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ಮಾಹಿತಿ: "${primaryCase.title_kn}". ಈ ಪ್ರಕರಣವು ${primaryCase.district} ಜಿಲ್ಲೆಯ ${primaryCase.station} ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ${primaryCase.date_reported} ರಂದು ದಾಖಲಾಗಿದೆ. ಪ್ರಕರಣದ ಸ್ಥಿತಿ: "${primaryCase.status === 'open' ? 'ಮುಕ್ತ' : 'ತನಿಖೆಯಲ್ಲಿದೆ'}". ವಿವರ: ${primaryCase.description_kn}`;
      } else {
        responseText = `Case details found for **${primaryCase.fir_number}**: "${primaryCase.title}". Reported on ${primaryCase.date_reported} at ${primaryCase.station} in ${primaryCase.district}. Current status is: "${primaryCase.status}". Summary: ${primaryCase.description}`;
      }
      
      suggestions = [
        `Who is the primary accused in ${primaryCase.fir_number}?`,
        `Are there financial transactions linked to this FIR?`,
        `Show mapping coordinates of crime hotspots in ${primaryCase.district}`
      ];
    } else {
      // Fallback query matching specific analytics or generic crime types
      if (normalizedQuery.includes('cyber') || normalizedQuery.includes('phishing')) {
        citations = ['CR No. 003/2025'];
        if (language === 'KN') {
          responseText = `ಬೆಂಗಳೂರು ನಗರದಲ್ಲಿ ಸಕ್ರಿಯವಾಗಿರುವ ಸೈಬರ್ ಫಿಶಿಂಗ್ ಜಾಲಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ವಿವರಗಳು ಪತ್ತೆಯಾಗಿವೆ. ಮುಖ್ಯ ಆರೋಪಿ **ಸಮೀರ್ ಅಹಮದ್** (ಅಲಿಯಾಸ್ "ಬೈಟ್‌ಕೋಡ್ ಸಮೀರ್") ಪ್ರಕರಣ **CR No. 003/2025** ರಲ್ಲಿ ಭಾಗಿಯಾಗಿದ್ದಾರೆ. ಇವರು ಹಿರಿಯ ನಾಗರಿಕರ ಬ್ಯಾಂಕ್ ಖಾತೆಗಳನ್ನು ಫಿಶಿಂಗ್ ವೆಬ್‌ಸೈಟ್‌ಗಳ ಮೂಲಕ ಹ್ಯಾಕ್ ಮಾಡಿ ಹಣ ವರ್ಗಾಯಿಸುತ್ತಾರೆ.`;
        } else {
          responseText = `Cyber fraud records flag a phishing network active in Bengaluru Urban. The primary offender is **Sameer Ahmed** (alias "Bytecode Sameer") linked to **CR No. 003/2025**. Modus Operandi involves spoofing banking portals to compromise senior citizen accounts.`;
        }
        suggestions = [
          'Show transactions linked to Sameer Ahmed',
          'Who are Sameer Ahmed\'s accomplices?',
          'Analyze cybercrime hotspots in Bengaluru'
        ];
      } else if (normalizedQuery.includes('sand') || normalizedQuery.includes('smuggling')) {
        citations = ['CR No. 002/2025'];
        if (language === 'KN') {
          responseText = `ದಾವಣಗೆರೆ ಮತ್ತು ಶಿವಮೊಗ್ಗ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ಅಕ್ರಮ ಮರಳು ಗಣಿಗಾರಿಕೆ ದಂಧೆ ಪತ್ತೆಯಾಗಿದೆ. ಮುಖ್ಯ ಆರೋಪಿ **ಮುನಿರಾಜು ಸ್ವಾಮಿ** (ಅಲಿಯಾಸ್ "ಮುನಿ") ಪ್ರಕರಣ **CR No. 002/2025** ಕ್ಕೆ ಸಂಬಂಧಿಸಿದ್ದು, ಲಾರಿ ಚಾಲಕರೊಂದಿಗೆ ಸೇರಿ ಅಕ್ರಮ ಸಾಗಾಣಿಕೆ ನಡೆಸುತ್ತಾರೆ.`;
        } else {
          responseText = `Illegal sand smuggling cartels have been flagged in Davanagere district. The suspect **Muniraju Swamy** (alias "Muni") is linked to case **CR No. 002/2025**, operating heavy transport trucks along river beds.`;
        }
        suggestions = [
          'Show Muniraju Swamy\'s threat indicators',
          'List Davanagere sand smuggling co-accused',
          'Plot hotspot map for Davanagere'
        ];
      } else {
        citations = [];
        confidence = 'Low';
        confidenceReason = 'No specific FIR records found in database matching the search keyword.';
        if (language === 'KN') {
          responseText = `ಕ್ಷಮಿಸಿ, ನಿಮ್ಮ ಹುಡುಕಾಟ ಪದಕ್ಕೆ ("${message}") ಸಂಬಂಧಿಸಿದ ಯಾವುದೇ ನಿರ್ದಿಷ್ಟ ಪ್ರಕರಣಗಳು ಅಥವಾ ಆರೋಪಿಗಳು ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಂದು ಜಿಲ್ಲೆ, ಅಪರಾಧ ಪ್ರಕಾರ ಅಥವಾ ಎಫ್ಐಆರ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.`;
          suggestions = [
            'ಬೆಂಗಳೂರಿನ ಸೈಬರ್ ವಂಚನೆಗಳನ್ನು ತೋರಿಸಿ',
            'ಆರೋಪಿ ಕಾರ್ತಿಕ್ ಗೌಡ ಯಾರು?',
            'ಮಾದಕ ದ್ರವ್ಯ ಪ್ರಕರಣಗಳ ಮುನ್ಸೂಚನೆ ವರದಿ'
          ];
        } else {
          responseText = `I could not find any specific cases or accused matching your query "${message}". Please refine your query by specifying a district (e.g., Mysuru), a crime type (e.g., narcotics), or a suspect name.`;
          suggestions = [
            'Show repeat offenders in Bengaluru Urban',
            'Who is Kulla Karthik?',
            'What is the risk level of Anjali D’Souza?'
          ];
        }
      }
    }

    return NextResponse.json({
      content: responseText,
      confidence,
      confidenceReason,
      citations,
      suggestions,
      suggested_queries: suggestions
    });

  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// Regex utility to extract KSP FIR format: [CR No. XXX/YYYY]
function extractFIRs(text: string): string[] {
  const regex = /\[CR\s+No\.\s+\d{3}\/\d{4}\]/gi;
  const matches = text.match(regex);
  if (!matches) return [];
  return matches.map(m => m.replace('[', '').replace(']', ''));
}

// Parse Confidence fields written by Claude
function parseConfidenceAndContent(text: string) {
  let confidence = 'Medium';
  let confidenceReason = 'Inferred from data logs.';
  let cleanContent = text;

  const confRegex = /confidence:\s*(high|medium|low)/i;
  const match = text.match(confRegex);
  if (match) {
    confidence = match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase();
  }

  const reasonRegex = /confidence\s+reason:\s*([^\n]+)/i;
  const reasonMatch = text.match(reasonRegex);
  if (reasonMatch) {
    confidenceReason = reasonMatch[1].trim();
  }

  // Remove confidence blocks from response text if they pollute the final output
  cleanContent = text
    .replace(/confidence:\s*(high|medium|low)/gi, '')
    .replace(/confidence\s+reason:\s*([^\n]+)/gi, '')
    .trim();

  return { confidence, confidenceReason, cleanContent };
}

// Parse suggested questions
function parseSuggestions(text: string, language: string): string[] {
  const suggestions: string[] = [];
  const lines = text.split('\n');
  lines.forEach(line => {
    if (line.includes('?') && suggestions.length < 3) {
      const cleanLine = line.replace(/^\d+[\.\)-]\s*/, '').replace(/^-+\s*/, '').trim();
      if (cleanLine) suggestions.push(cleanLine);
    }
  });

  if (suggestions.length < 3) {
    if (language === 'KN') {
      return ['ಪ್ರಕರಣದ ಕಡತಗಳನ್ನು ತೋರಿಸಿ', 'ಹಣಕಾಸು ವರ್ಗಾವಣೆಗಳನ್ನು ತೋರಿಸಿ', 'ಸಂಬಂಧಿತ ಆರೋಪಿಗಳ ಜಾಲ'];
    }
    return ['Show related cases', 'Show transaction logs', 'Show relationship network'];
  }

  return suggestions;
}
