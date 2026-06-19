import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';

export async function GET() {
  try {
    const cases = db.getCases();
    const accused = db.getAccused();
    const victims = db.getVictims();
    const relationships = db.getRelationships();
    const caseAccused = db.getCaseAccused();

    const nodes: any[] = [];
    const edges: any[] = [];

    // 1. Add Accused nodes
    accused.forEach(a => {
      nodes.push({
        data: {
          id: a.id,
          label: a.name,
          alias: a.alias || 'No Alias',
          type: 'accused',
          risk_score: a.risk_score,
          color: '#C8102E', // Red Circle
          shape: 'ellipse'
        }
      });
    });

    // 2. Add Case nodes
    cases.forEach(c => {
      nodes.push({
        data: {
          id: c.id,
          label: c.fir_number,
          title: c.title,
          type: 'case',
          color: '#1A1A1A', // Dark Square
          shape: 'rectangle'
        }
      });
    });

    // 3. Add Victim nodes (sample subset to avoid cluttering, e.g. first 20)
    victims.slice(0, 20).forEach(v => {
      nodes.push({
        data: {
          id: v.id,
          label: v.name,
          type: 'victim',
          color: '#3B82F6', // Blue Circle
          shape: 'ellipse'
        }
      });

      // Edge from Victim to Case
      edges.push({
        data: {
          id: `e_v_c_${v.id}`,
          source: v.id,
          target: v.case_id,
          label: 'statement summary',
          type: 'victim-case',
          style: 'solid'
        }
      });
    });

    // 4. Add Location nodes (districts)
    const districts = Array.from(new Set(cases.map(c => c.district)));
    districts.forEach(dist => {
      const locId = `loc_${dist.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      nodes.push({
        data: {
          id: locId,
          label: dist,
          type: 'location',
          color: '#10B981', // Green Hexagon
          shape: 'hexagon'
        }
      });
    });

    // 5. Add Financial Account nodes
    // Locate financial account ids in relationship strings
    relationships.forEach(r => {
      if (r.entity_b_type === 'financial') {
        nodes.push({
          data: {
            id: r.entity_b_id,
            label: r.entity_b_id.toUpperCase().replace('BANK_ACCT_', 'A/C '),
            type: 'financial',
            color: '#D97706', // Gold Diamond
            shape: 'diamond'
          }
        });
      }
    });

    // --- EDGES ASSEMBLY ---

    // Accused -> Case
    caseAccused.forEach((ca, idx) => {
      edges.push({
        data: {
          id: `e_ca_${idx}`,
          source: ca.accused_id,
          target: ca.case_id,
          label: ca.role,
          type: 'accused-case',
          style: 'solid'
        }
      });
    });

    // Accused -> Accused, Accused -> Location, Accused -> Financial
    relationships.forEach((r, idx) => {
      // Avoid duplicate financial nodes
      if (r.entity_a_type === 'accused') {
        const edgeStyle = r.relationship_type === 'associated with' ? 'dashed' : 'solid';
        edges.push({
          data: {
            id: `e_rel_${idx}`,
            source: r.entity_a_id,
            target: r.entity_b_id,
            label: r.relationship_type,
            type: `${r.entity_a_type}-${r.entity_b_type}`,
            style: edgeStyle,
            strength: r.strength
          }
        });
      }
    });

    return NextResponse.json({ nodes, edges });

  } catch (error: any) {
    console.error('Network API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
