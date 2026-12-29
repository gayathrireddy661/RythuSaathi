/**
 * Smart Eligibility Engine for RythuSaathi
 * Compares farmer answers against scheme eligibility criteria stored in SQLite.
 * NEVER guarantees eligibility — always classifies into:
 * - potentially_eligible
 * - not_eligible
 * - more_info_required
 */

export function evaluateEligibility(answers, schemesWithDetails) {
  const normalized = {
    state: String(answers.state || '').trim(),
    district: String(answers.district || '').trim(),
    owns_land: String(answers.owns_land || '').toLowerCase(), // 'yes' | 'no' | 'unsure'
    land_size_acres:
      answers.land_size_acres === '' || answers.land_size_acres === null || answers.land_size_acres === undefined
        ? null
        : Number(answers.land_size_acres),
    farming_type: String(answers.farming_type || '').trim(),
    farmer_category: String(answers.farmer_category || '').toLowerCase(), // 'individual' | 'group' | 'unsure'
    has_bank_account: String(answers.has_bank_account || '').toLowerCase(), // 'yes' | 'no' | 'unsure'
  };

  const results = {
    potentially_eligible: [],
    more_info_required: [],
    not_eligible: [],
  };

  for (const scheme of schemesWithDetails) {
    const satisfiedConditions = [];
    const failedConditions = [];
    const verifyConditions = [];

    // State applicability check
    const statesList = scheme.states_applicable === 'ALL'
      ? null
      : String(scheme.states_applicable)
          .split(',')
          .map((s) => s.trim().toLowerCase());

    if (statesList && normalized.state) {
      if (statesList.includes(normalized.state.toLowerCase())) {
        satisfiedConditions.push(`Available in ${normalized.state}`);
      } else {
        failedConditions.push(`Applicable only in: ${scheme.states_applicable}`);
      }
    } else if (statesList && !normalized.state) {
      verifyConditions.push('Please select your state to confirm availability.');
    } else if (normalized.state) {
      satisfiedConditions.push(`Central/pan-India scheme available in ${normalized.state}`);
    }

    for (const c of scheme.eligibility_criteria || []) {
      const field = c.field;
      const val = c.value;
      const desc = c.description;

      if (field === 'owns_land') {
        if (!normalized.owns_land || normalized.owns_land === 'unsure') {
          verifyConditions.push(`${desc} — Confirm land ownership/tenancy status.`);
        } else if (val === 'yes' && normalized.owns_land === 'yes') {
          satisfiedConditions.push(desc);
        } else if (val === 'yes' && normalized.owns_land === 'no') {
          if (c.is_mandatory) {
            failedConditions.push(desc);
          } else {
            verifyConditions.push(desc);
          }
        } else {
          satisfiedConditions.push(desc);
        }
      } else if (field === 'land_size_acres') {
        if (normalized.land_size_acres === null || Number.isNaN(normalized.land_size_acres)) {
          verifyConditions.push(`${desc} — Enter your landholding size.`);
        } else if (c.operator === 'gt') {
          const threshold = Number(val);
          if (normalized.land_size_acres > threshold) {
            satisfiedConditions.push(`${desc} (Your input: ${normalized.land_size_acres} acres)`);
          } else if (normalized.owns_land === 'no') {
            failedConditions.push(`${desc} (No owned land reported)`);
          } else {
            verifyConditions.push(`${desc} (Your input: ${normalized.land_size_acres} acres — verify exact land record area)`);
          }
        } else if (c.operator === 'lte') {
          const threshold = Number(val);
          if (normalized.land_size_acres <= threshold) {
            satisfiedConditions.push(`${desc} (Your input: ${normalized.land_size_acres} acres)`);
          } else {
            verifyConditions.push(`${desc} — Larger holdings may still be eligible under general category; verify with local office.`);
          }
        }
      } else if (field === 'has_bank_account') {
        if (!normalized.has_bank_account || normalized.has_bank_account === 'unsure') {
          verifyConditions.push(`${desc} — Confirm whether you have an active bank account.`);
        } else if (val === 'yes' && normalized.has_bank_account === 'yes') {
          satisfiedConditions.push(desc);
        } else if (val === 'yes' && normalized.has_bank_account === 'no') {
          verifyConditions.push(`${desc} — An active bank account is typically required before applying.`);
        }
      } else if (field === 'farmer_category') {
        const allowed = String(val)
          .toLowerCase()
          .split(',')
          .map((s) => s.trim());
        if (!normalized.farmer_category || normalized.farmer_category === 'unsure') {
          verifyConditions.push(`${desc} — Specify individual farmer or farmer group/FPO.`);
        } else if (allowed.includes('all') || allowed.includes(normalized.farmer_category)) {
          satisfiedConditions.push(desc);
        } else {
          if (c.is_mandatory) {
            failedConditions.push(desc);
          } else {
            verifyConditions.push(`${desc} — Check if you can apply via an FPO/Cooperative/SHG.`);
          }
        }
      } else if (field === 'farming_type') {
        const allowed = String(val)
          .toLowerCase()
          .split(',')
          .map((s) => s.trim());
        if (!normalized.farming_type) {
          verifyConditions.push(desc);
        } else if (allowed.includes('all') || allowed.includes(normalized.farming_type.toLowerCase())) {
          satisfiedConditions.push(desc);
        } else {
          verifyConditions.push(`${desc} — Confirm if your crop/activity (${normalized.farming_type}) is notified in your district.`);
        }
      } else if (field === 'verification') {
        verifyConditions.push(c.verification_note || desc);
      }
    }

    // Add district-level reminder for general accuracy
    if (normalized.district && scheme.slug === 'pmfby') {
      verifyConditions.push(
        `Confirm whether your crop is notified under PMFBY in ${normalized.district} for the current season.`
      );
    }

    let status = 'potentially_eligible';
    let summaryReason = '';

    if (failedConditions.length > 0) {
      status = 'not_eligible';
      summaryReason =
        `Based on the details provided, you may not currently meet one or more core requirements for ${scheme.short_name}. Please verify with your local agriculture office if your situation changes.`;
    } else if (
      normalized.owns_land === '' ||
      normalized.owns_land === 'unsure' ||
      normalized.has_bank_account === '' ||
      normalized.has_bank_account === 'unsure' ||
      normalized.has_bank_account === 'no' ||
      normalized.land_size_acres === null
    ) {
      status = 'more_info_required';
      summaryReason =
        `More details are needed to assess ${scheme.short_name}. Please check the verification items below and confirm with official authorities.`;
    } else if (scheme.slug === 'pm-kusum' && normalized.owns_land === 'no') {
      status = 'not_eligible';
      summaryReason =
        'PM-KUSUM generally requires eligible agricultural land or farmer group/cooperative participation. Verify eligibility with your state nodal agency.';
    } else {
      status = 'potentially_eligible';
      summaryReason =
        `Your profile aligns with the key initial conditions for ${scheme.short_name}. Final eligibility and approval always depend on official government verification.`;
    }

    // Special check for not-eligible overrides when a farmer doesn't have land for land-based schemes
    if (status === 'more_info_required' && failedConditions.length > 0) {
      status = 'not_eligible';
    }

    results[status].push({
      scheme_id: scheme.id,
      slug: scheme.slug,
      name: scheme.name,
      short_name: scheme.short_name,
      category: scheme.category,
      official_url: scheme.official_url,
      source_name: scheme.source_name,
      last_verified_date: scheme.last_verified_date,
      status,
      summary_reason: summaryReason,
      satisfied_conditions: satisfiedConditions,
      failed_conditions: failedConditions,
      verify_conditions: verifyConditions,
      required_documents: scheme.required_documents || [],
      application_steps: scheme.application_steps || [],
      disclaimer:
        'Final eligibility, benefit amount, and approval strictly depend on official government verification and applicable guidelines.',
    });
  }

  return {
    evaluated_at: new Date().toISOString(),
    farmer_inputs: normalized,
    counts: {
      potentially_eligible: results.potentially_eligible.length,
      more_info_required: results.more_info_required.length,
      not_eligible: results.not_eligible.length,
      total: schemesWithDetails.length,
    },
    disclaimer:
      'RythuSaathi provides indicative guidance only and never guarantees government scheme eligibility. Final approval depends on verification by the concerned government department.',
    results,
  };
}
