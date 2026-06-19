import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const crimeType = searchParams.get('crime_type') || '';
    const district = searchParams.get('district') || '';

    // If case ID specified, return single case dossier
    if (id) {
      const caseDetail = db.getCaseById(id);
      if (!caseDetail) {
        return NextResponse.json({ error: 'Case not found' }, { status: 404 });
      }
      
      const accused = db.getAccusedForCase(id);
      const victims = db.getVictimsByCaseId(id);

      return NextResponse.json({
        ...caseDetail,
        accused,
        victims
      });
    }

    // Return list of cases matching filters
    let cases = db.getCases();

    if (search) {
      const q = search.toLowerCase();
      cases = cases.filter(c => 
        c.fir_number.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        (c.title_kn && c.title_kn.toLowerCase().includes(q)) ||
        c.description.toLowerCase().includes(q)
      );
    }

    if (status) {
      cases = cases.filter(c => c.status === status);
    }

    if (crimeType) {
      cases = cases.filter(c => c.crime_type === crimeType);
    }

    if (district) {
      cases = cases.filter(c => c.district === district);
    }

    return NextResponse.json(cases);

  } catch (error: any) {
    console.error('Cases API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 505 });
  }
}
