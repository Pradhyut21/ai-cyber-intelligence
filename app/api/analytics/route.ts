import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { SEED_CRIME_TRENDS, SEED_CASES, SEED_ACCUSED, SEED_VICTIMS, DISTRICTS } from '@/lib/db-seed';

export async function GET() {
  try {
    const cases = db.getCases();
    const accused = db.getAccused();
    const victims = db.getVictims();
    const trends = db.getCrimeTrends();

    // 1. Monthly aggregated data (Trends Tab)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const monthlyTrends = months.map(month => {
      const result: any = { month };
      DISTRICTS.forEach(dist => {
        result[dist] = trends
          .filter(t => t.month === month && t.district === dist)
          .reduce((sum, item) => sum + item.count, 0);
      });
      return result;
    });

    // 2. Top 10 Crime Types
    const crimeCounts = cases.reduce((acc, c) => {
      acc[c.crime_type] = (acc[c.crime_type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const topCrimes = Object.entries(crimeCounts)
      .map(([name, count]) => ({ name: name.toUpperCase(), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // 3. Seasonal Heatmap (GitHub style)
    // We map days of week (0-6) and weeks of year to simulate calendar grid
    const seasonalGrid = Array.from({ length: 90 }).map((_, index) => {
      const count = 3 + Math.floor(Math.sin(index) * 3) + Math.floor(Math.random() * 6);
      
      const d = new Date();
      d.setDate(d.getDate() - (90 - index));
      const dateString = d.toISOString().split('T')[0];
      
      const crimeTypesList = ['Cybercrime', 'Theft', 'Narcotics', 'Homicide', 'Financial Fraud', 'Organized Crime', 'Trafficking', 'Assault'];
      const topCrimeType = crimeTypesList[index % crimeTypesList.length];

      return {
        date: dateString,
        value: count,
        topCrimeType
      };
    });

    // 4. Demographics (Gender)
    const genderCounts = accused.reduce((acc, a) => {
      acc[a.gender] = (acc[a.gender] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const genderData = Object.entries(genderCounts).map(([name, value]) => ({ name, value }));

    // 5. Demographics (Age Groups)
    const ageGroups = {
      '18-25': accused.filter(a => a.age >= 18 && a.age <= 25).length,
      '26-35': accused.filter(a => a.age >= 26 && a.age <= 35).length,
      '36-45': accused.filter(a => a.age >= 36 && a.age <= 45).length,
      '46-55': accused.filter(a => a.age >= 46 && a.age <= 55).length,
      '55+': accused.filter(a => a.age > 55).length
    };
    const ageData = Object.entries(ageGroups).map(([group, count]) => ({ group, count }));

    // 6. Demographics (Socio-Economic comparison)
    // Mock socio-economic scores (0-100) vs crime rate (cases per 10k)
    const socioEconomicData = DISTRICTS.map((dist, idx) => {
      const caseCount = cases.filter(c => c.district === dist).length;
      // High score = better socio-economic index.
      // Usually, there is a complex scatter correlation.
      const indexScore = 85 - (idx * 4) - (caseCount * 1.5);
      return {
        district: dist,
        socioIndex: parseFloat(indexScore.toFixed(1)),
        crimeRate: caseCount * 12
      };
    });

    // 7. Demographics (Victim demographics by crime type)
    const victimDemographics = ['theft', 'assault', 'cybercrime', 'financial fraud', 'narcotics', 'homicide'].map(type => {
      const typeCases = cases.filter(c => c.crime_type === type).map(c => c.id);
      const typeVictims = victims.filter(v => typeCases.includes(v.case_id));
      return {
        crime_type: type.toUpperCase(),
        male: typeVictims.filter(v => v.gender === 'Male').length,
        female: typeVictims.filter(v => v.gender === 'Female').length
      };
    });

    // 8. Forecasting projections (Historical + Dashed Future Projections)
    const historicalActuals = [
      { month: 'Jan', actual: 120, projected: null },
      { month: 'Feb', actual: 135, projected: null },
      { month: 'Mar', actual: 115, projected: null },
      { month: 'Apr', actual: 142, projected: null },
      { month: 'May', actual: 155, projected: null },
      { month: 'Jun', actual: 160, projected: 160 }, // bridge
      { month: 'Jul', actual: null, projected: 172 },
      { month: 'Aug', actual: null, projected: 185 },
      { month: 'Sep', actual: null, projected: 198 }
    ];

    return NextResponse.json({
      monthlyTrends,
      topCrimes,
      seasonalGrid,
      genderData,
      ageData,
      socioEconomicData,
      victimDemographics,
      historicalActuals
    });

  } catch (error: any) {
    console.error('Analytics API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
