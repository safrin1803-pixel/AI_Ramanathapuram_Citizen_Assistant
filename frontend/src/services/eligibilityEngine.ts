import { Scheme, SchemeRule, UserProfile, EligibilityResult } from '../types';
import verifiedSchemesData from '../data/verified_schemes.json';

export function getStoredUserProfile(): Partial<UserProfile> {
  try {
    const cached = localStorage.getItem('rmd_user_profile');
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (e) {
    console.error('Failed to parse cached profile', e);
  }
  return {};
}

export function evaluateSchemeRules(
  scheme: Scheme,
  profile: Partial<UserProfile>
): EligibilityResult {
  const rules = (scheme.eligibility_rules || []) as SchemeRule[];
  const schemeTitleEn = scheme.official_name_en || scheme.slug;
  const schemeTitleTa = scheme.name_ta || scheme.slug;

  // If no rules, scheme is universally available for district residents
  if (!rules || rules.length === 0) {
    return {
      scheme_id: scheme.id,
      scheme_title_en: schemeTitleEn,
      scheme_title_ta: schemeTitleTa,
      status: 'eligible',
      match_percentage: 100,
      reasons: ['அனைத்து ராமநாதபுரம் மாவட்ட மக்களுக்கும் பொதுவான நலத்திட்டம் (Universal Scheme)'],
      missing_fields: [],
      official_disclaimer_en: 'Subject to document verification by competent government authority',
      official_disclaimer_ta: 'அரசு துறை சரிபார்ப்புக்கு உட்பட்டது'
    };
  }

  const p: Partial<UserProfile> = {
    ...getStoredUserProfile(),
    ...profile
  };

  const matchedReasons: string[] = [];
  const missingFields: string[] = [];
  const disqualifications: string[] = [];
  let satisfiedRulesCount = 0;
  let totalRulesCount = rules.length;

  for (const rule of rules) {
    const key = rule.rule_key;
    const op = rule.operator;
    const expected = rule.value;
    const isMandatory = rule.is_mandatory !== false;

    let userVal: any = undefined;

    if (key === 'gender') userVal = p.gender;
    else if (key === 'min_age' || key === 'max_age') userVal = p.age;
    else if (key === 'max_annual_income' || key === 'annual_income') userVal = p.annual_income;
    else if (key === 'occupation') userVal = p.occupation;
    else if (key === 'is_student') userVal = p.is_student;
    else if (key === 'is_marine_fisherman' || key === 'is_fisherman') userVal = p.is_marine_fisherman ?? p.is_fisherman;
    else if (key === 'has_fishing_vessel') userVal = p.has_fishing_vessel;
    else if (key === 'vessel_type') userVal = p.vessel_type;
    else if (key === 'has_biometric_id') userVal = p.has_biometric_id;
    else if (key === 'has_patta_land') userVal = p.has_patta_land ?? p.is_farmer;
    else if (key === 'is_farmer') userVal = p.is_farmer;
    else if (key === 'disability_required' || key === 'is_disabled') userVal = p.is_differently_abled ?? p.is_disabled;
    else if (key === 'marital_status') userVal = p.marital_status;
    else if (key === 'is_women_head_of_family') userVal = p.is_women_head_of_family;
    else if (key === 'community') userVal = p.community ?? p.social_category;
    else if (key === 'district_required') userVal = p.district || 'Ramanathapuram';
    else if (key === 'area_type') userVal = p.area_type;
    else if (key in p) userVal = (p as any)[key];

    // If user value is completely empty / unspecified
    if (userVal === undefined || userVal === null || userVal === '') {
      if (isMandatory) {
        missingFields.push(rule.description_ta || rule.description_en || key);
      }
      continue;
    }

    let isSatisfied = false;

    if (key === 'gender') {
      const g = String(userVal).toLowerCase();
      const exp = expected.toLowerCase();
      if (exp === 'female') {
        isSatisfied = g === 'female' || p.is_women_head_of_family === true;
      } else if (exp === 'male') {
        isSatisfied = g === 'male';
      } else {
        isSatisfied = g === exp;
      }
    } else if (key === 'min_age') {
      const numAge = Number(userVal);
      isSatisfied = !isNaN(numAge) && numAge >= Number(expected);
    } else if (key === 'max_age') {
      const numAge = Number(userVal);
      isSatisfied = !isNaN(numAge) && numAge <= Number(expected);
    } else if (key === 'max_annual_income' || key === 'annual_income') {
      const numIncome = Number(userVal);
      isSatisfied = !isNaN(numIncome) && numIncome <= Number(expected);
    } else if (key === 'occupation') {
      const occ = String(userVal).toLowerCase();
      const exp = expected.toLowerCase();
      if (exp.includes('farmer') || exp.includes('agri')) {
        isSatisfied = occ.includes('farmer') || occ.includes('agri') || p.is_farmer === true;
      } else if (exp.includes('fish')) {
        isSatisfied = occ.includes('fish') || p.is_fisherman === true || p.is_marine_fisherman === true;
      } else if (exp.includes('student')) {
        isSatisfied = occ.includes('student') || p.is_student === true;
      } else {
        isSatisfied = occ.includes(exp);
      }
    } else if (key === 'is_student') {
      isSatisfied = userVal === true || String(p.occupation || '').toLowerCase().includes('student');
    } else if (key === 'is_marine_fisherman' || key === 'is_fisherman') {
      isSatisfied = userVal === true || String(p.occupation || '').toLowerCase().includes('fish');
    } else if (key === 'has_patta_land' || key === 'is_farmer') {
      isSatisfied = userVal === true || String(p.occupation || '').toLowerCase().includes('agri') || String(p.occupation || '').toLowerCase().includes('farm');
    } else if (key === 'disability_required' || key === 'is_disabled') {
      isSatisfied = userVal === true || Boolean(p.disability_percentage && p.disability_percentage > 0);
    } else if (key === 'marital_status') {
      isSatisfied = String(userVal).toLowerCase() === expected.toLowerCase();
    } else if (key === 'community') {
      const comm = String(userVal).toUpperCase();
      const exp = expected.toUpperCase();
      isSatisfied = exp.includes(comm);
    } else if (op === 'gte') {
      isSatisfied = Number(userVal) >= Number(expected);
    } else if (op === 'lte') {
      isSatisfied = Number(userVal) <= Number(expected);
    } else if (op === 'eq') {
      isSatisfied = String(userVal).toLowerCase() === expected.toLowerCase();
    } else if (op === 'bool') {
      const expBool = expected.toLowerCase() === 'true' || expected === '1';
      isSatisfied = Boolean(userVal) === expBool;
    } else {
      isSatisfied = String(userVal).toLowerCase() === expected.toLowerCase();
    }

    if (isSatisfied) {
      satisfiedRulesCount++;
      matchedReasons.push(rule.description_ta || rule.description_en);
    } else if (isMandatory) {
      disqualifications.push(rule.description_ta || rule.description_en);
    }
  }

  // Domain-specific smart recommendations based on citizen profile
  let bonusMatch = 0;
  let customReasonTa = '';
  let customReasonEn = '';

  // 1. Agriculture
  if (
    (scheme.category === 'agriculture' || scheme.id.includes('KISAN') || scheme.id.includes('CROP') || scheme.id.includes('MUNDU')) &&
    (p.is_farmer || p.has_patta_land || String(p.occupation || '').toLowerCase().includes('agri') || String(p.occupation || '').toLowerCase().includes('farm'))
  ) {
    bonusMatch = 30;
    customReasonTa = 'நீங்கள் விவசாயி எனப் பதிவு செய்துள்ளதால், இத்திட்டம் உங்களுக்கு மிகவும் பொருத்தமானது.';
    customReasonEn = 'Directly recommended based on your agricultural farmer profile.';
  }

  // 2. Fisheries
  if (
    (scheme.category === 'fisheries' || scheme.id.includes('FISH')) &&
    (p.is_fisherman || p.is_marine_fisherman || String(p.occupation || '').toLowerCase().includes('fish'))
  ) {
    bonusMatch = 30;
    customReasonTa = 'ராமநாதபுரம் கடலோர மீனவர் சுயவிவரத்தின்படி இத்திட்டம் உங்களுக்கு நேரடியாகப் பொருந்துகிறது.';
    customReasonEn = 'Directly recommended for your coastal marine fisheries profile.';
  }

  // 3. Women & KMUT
  if (
    scheme.id === 'TN_KMUT_001' &&
    p.gender === 'female' &&
    (p.age === undefined || p.age >= 21) &&
    (p.annual_income === undefined || p.annual_income <= 250000)
  ) {
    bonusMatch = 40;
    customReasonTa = 'குடும்பத் தலைவிகளுக்கான மாதம் ₹1,000 உரிமைத் தொகைக்கு உங்கள் சுயவிவரம் முழு தகுதி பெற்றுள்ளது.';
    customReasonEn = 'Eligible female head of family with income under ₹2.5 Lakhs (₹1,000/mo DBT).';
  }

  // 4. Pudhumai Penn (Female Student)
  if (
    scheme.id === 'TN_PUDHUMAI_PENN_002' &&
    p.gender === 'female' &&
    (p.is_student || String(p.occupation || '').toLowerCase().includes('student'))
  ) {
    bonusMatch = 40;
    customReasonTa = 'அரசுப் பள்ளியில் பயின்று கல்லூரி செல்லும் மாணவிகளுக்கான மாதம் ₹1,000 புதுமைப் பெண் திட்டம்.';
    customReasonEn = 'Moovalur Ramamirtham Pudhumai Penn: ₹1,000/month for female college students.';
  }

  // 5. Tamil Pudhalvan (Male Student)
  if (
    scheme.id === 'TN_TAMIL_PUDHALVAN_003' &&
    p.gender === 'male' &&
    (p.is_student || String(p.occupation || '').toLowerCase().includes('student'))
  ) {
    bonusMatch = 40;
    customReasonTa = 'அரசுப் பள்ளியில் பயின்று கல்லூரி செல்லும் மாணவர்களுக்கான மாதம் ₹1,000 தமிழ் புதல்வன் திட்டம்.';
    customReasonEn = 'Tamil Pudhalvan: ₹1,000/month for male college students.';
  }

  // 6. Old Age Pension (Senior Citizen)
  if (
    (scheme.id === 'TN_IGNOAPS_012' || scheme.category === 'pensions') &&
    p.age &&
    p.age >= 60
  ) {
    bonusMatch = 40;
    customReasonTa = '60 வயதுக்கு மேற்பட்ட முதியோர்களுக்கான மாதம் ₹1,200 முதியோர் ஓய்வூதியத் திட்டம்.';
    customReasonEn = 'Monthly Old Age Pension of ₹1,200 for senior citizens aged 60 and above.';
  }

  // 7. Differently Abled
  if (
    (scheme.id === 'TN_DISABILITY_PENSION_014' || scheme.category === 'disability') &&
    (p.is_differently_abled || p.is_disabled || (p.disability_percentage && p.disability_percentage >= 40))
  ) {
    bonusMatch = 40;
    customReasonTa = 'மாற்றுத்திறனாளிகளுக்கான மாதம் ₹2,000 பராமரிப்பு உதவித்தொகை.';
    customReasonEn = 'Monthly Maintenance Allowance of ₹2,000 for differently-abled citizens.';
  }

  // 8. General Health Insurance (CMCHIS)
  if (scheme.id === 'TN_CMCHIS_010' && (!p.annual_income || p.annual_income <= 120000)) {
    bonusMatch = 25;
    customReasonTa = 'குடும்ப அட்டைதாரர்களுக்கான ஆண்டுக்கு ₹5 லட்சம் வரை கட்டணமில்லா மருத்துவ காப்பீடு.';
    customReasonEn = 'Cashless hospital treatment up to ₹5,00,000 per family per year.';
  }

  // Determine final status & match percentage
  let status: 'eligible' | 'needs_info' | 'ineligible' = 'needs_info';
  let matchPercentage = 50;

  if (disqualifications.length > 0) {
    status = 'ineligible';
    matchPercentage = Math.max(10, Math.floor((satisfiedRulesCount / totalRulesCount) * 40));
  } else if (missingFields.length > 0) {
    if (satisfiedRulesCount > 0 || bonusMatch > 0) {
      status = 'needs_info';
      matchPercentage = Math.min(85, Math.max(60, Math.floor((satisfiedRulesCount / totalRulesCount) * 70) + bonusMatch));
    } else {
      status = 'needs_info';
      matchPercentage = 50;
    }
  } else {
    // All mandatory rules satisfied!
    status = 'eligible';
    matchPercentage = Math.min(100, Math.max(90, Math.floor((satisfiedRulesCount / totalRulesCount) * 100) + bonusMatch));
  }

  // If there is a strong profile match bonus, mark as eligible
  if (bonusMatch >= 30 && disqualifications.length === 0) {
    status = 'eligible';
    matchPercentage = Math.min(100, Math.max(92, matchPercentage));
  }

  const reasonsList: string[] = [];
  if (customReasonTa) {
    reasonsList.push(customReasonTa);
  }
  if (matchedReasons.length > 0) {
    reasonsList.push(...matchedReasons.slice(0, 3));
  } else if (reasonsList.length === 0) {
    if (status === 'eligible') {
      reasonsList.push('உங்கள் சுயவிவரம் திட்டத்தின் அனைத்து முதன்மைத் தகுதிகளையும் பூர்த்தி செய்கிறது.');
    } else if (status === 'needs_info') {
      reasonsList.push(`கூடுதல் விவரங்கள் தேவை: ${missingFields.slice(0, 2).join(', ')}`);
    } else {
      reasonsList.push(`விதிவிலக்கு: ${disqualifications.slice(0, 2).join(', ')}`);
    }
  }

  return {
    scheme_id: scheme.id,
    scheme_title_en: schemeTitleEn,
    scheme_title_ta: schemeTitleTa,
    status,
    match_percentage: matchPercentage,
    reasons: reasonsList,
    missing_fields: missingFields,
    official_disclaimer_en: 'Official departmental verification required before disbursement.',
    official_disclaimer_ta: 'அரசு துறை சரிபார்ப்புக்கு உட்பட்டது'
  };
}

export function evaluateAllSchemesOffline(profile?: Partial<UserProfile>): {
  results: EligibilityResult[];
  eligible_count: number;
  needs_info_count: number;
  ineligible_count: number;
} {
  const schemes = verifiedSchemesData as unknown as Scheme[];
  const results: EligibilityResult[] = [];
  let eligibleCount = 0;
  let needsInfoCount = 0;
  let ineligibleCount = 0;

  for (const scheme of schemes) {
    const res = evaluateSchemeRules(scheme, profile || {});
    if (res.status === 'eligible') eligibleCount++;
    else if (res.status === 'needs_info') needsInfoCount++;
    else ineligibleCount++;
    results.push(res);
  }

  // Sort: highest match percentage first!
  results.sort((a, b) => {
    if (b.match_percentage !== a.match_percentage) {
      return b.match_percentage - a.match_percentage;
    }
    const order = { eligible: 0, needs_info: 1, ineligible: 2 };
    return (order[a.status] || 0) - (order[b.status] || 0);
  });

  return {
    results,
    eligible_count: eligibleCount,
    needs_info_count: needsInfoCount,
    ineligible_count: ineligibleCount
  };
}
