import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const search = searchParams.get('search') || '';
    const risk = searchParams.get('risk') || ''; // high / medium / low
    const repeatOffender = searchParams.get('repeat_offender'); // boolean string
    const district = searchParams.get('district') || '';

    // If ID specified, return single offender dossier
    if (id) {
      const suspect = db.getAccusedById(id);
      if (!suspect) {
        return NextResponse.json({ error: 'Accused not found' }, { status: 404 });
      }

      const cases = db.getCasesForAccused(id);
      const transactions = db.getTransactionsByAccusedId(id);

      return NextResponse.json({
        ...suspect,
        cases,
        transactions
      });
    }

    // Return filtered list of accused
    let accused = db.getAccused();

    if (search) {
      const q = search.toLowerCase();
      accused = accused.filter(a => 
        a.name.toLowerCase().includes(q) ||
        a.alias.toLowerCase().includes(q) ||
        a.modus_operandi.toLowerCase().includes(q)
      );
    }

    if (risk) {
      if (risk === 'high') accused = accused.filter(a => a.risk_score >= 75);
      else if (risk === 'medium') accused = accused.filter(a => a.risk_score >= 50 && a.risk_score < 75);
      else if (risk === 'low') accused = accused.filter(a => a.risk_score < 50);
    }

    if (repeatOffender !== null && repeatOffender !== undefined) {
      const flag = repeatOffender === 'true';
      accused = accused.filter(a => a.repeat_offender === flag);
    }

    if (district) {
      // Filter accused active in the district (determined by address or case history district)
      accused = accused.filter(a => {
        const casesLinked = db.getCasesForAccused(a.id);
        return a.address.toLowerCase().includes(district.toLowerCase()) ||
          casesLinked.some(c => c.district.toLowerCase() === district.toLowerCase());
      });
    }

    return NextResponse.json(accused);

  } catch (error: any) {
    console.error('Accused API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 505 });
  }
}
