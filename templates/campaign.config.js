// ============================================================================================
// CAMPAIGN TEMPLATE: copy this file, rename it, fill it in.
// ============================================================================================
//
//   cp templates/campaign.config.js campaigns/<client>-<vertical>.config.js
//
// Everything a campaign needs lives in this one file. The pipeline, the copy rules, the checks
// and the push are the SAME for every campaign; only this file and the client crib sheet change.
// If you find yourself editing src/ to launch a campaign, the setting belongs here instead.
//
// Fields are marked:
//   [REQUIRED]  the run will not work without it
//   [ONE-OFF]   set once per client, then reused across their campaigns
//   [DIAL]      tune per campaign; a sensible default is given
//
// One vertical per campaign. Copy that has to serve two industries is sharp for neither.
// ============================================================================================

module.exports = {
  // -- IDENTITY -------------------------------------------------------------------------------
  name: 'client-vertical',              // [REQUIRED] matches the filename; tags every lead row
  client: 'Client Name',                // [REQUIRED] whose voice the copy is written in

  // -- DATABASE -------------------------------------------------------------------------------
  // [ONE-OFF] Give a client their own database whenever their data must not sit beside another
  // client's. If these env vars are missing the store must THROW, never fall back to a default
  // project: a silent fallback writes one client's leads into another's database.
  // Omit the block to use SUPABASE_URL / SUPABASE_SERVICE_KEY.
  // supabase: { url_env: 'CLIENT_SUPABASE_URL', key_env: 'CLIENT_SUPABASE_SERVICE_KEY' },

  concurrency: 8,                       // [DIAL] leads or companies worked on at once

  // -- WHO TO PULL ----------------------------------------------------------------------------
  pull: {
    // Most trusted source FIRST: when two sources find the same person, the dedupe keeps the
    // first one's record. See docs/tool-stack.md.
    sources: ['aiark', 'prospeo', 'getleads'],
    max_leads: 500,                     // [DIAL] people you want to KEEP after every filter
    candidate_multiplier: 15,           // [DIAL] over-pull factor; the narrower the ICP, the higher
    max_candidates: 20000,              // [DIAL] hard ceiling on what is pulled

    // Providers cap a single SEARCH, not the account. Splitting one broad search into narrower
    // ones gives each its own allowance. Both multiply the number of calls, so leave them off
    // unless a campaign needs the depth, and check how each source bills first.
    segment_by_location: false,         // [DIAL] one search per country
    segment_by_headcount: false,        // [DIAL] one search per headcount band

    // [REQUIRED] 40-50 companies that define the shape of the market, across DIFFERENT
    // sub-verticals. NOT the client's customers (those go in suppress below).
    lookalike_seeds: [],
  },

  // -- WHO NEVER TO CONTACT -------------------------------------------------------------------
  // [ONE-OFF] Always two kinds of company: the client's own customers, and every company named
  // as proof in the copy. Competitors of a proof client are NOT suppressed unless the client
  // says so: ask them.
  suppress: {
    domains: [],
    names: [],
    exclude_campaigns: [],              // companies already being contacted by these campaigns
  },

  // -- WHO QUALIFIES --------------------------------------------------------------------------
  filters: {
    industries: [],                     // [REQUIRED] provider labels: a cheap pre-filter only.
                                        // The classifier below decides real fit.

    // [REQUIRED] Seats that can say yes. ORDER MATTERS: it is the relevance rank when trimming
    // to the per-company cap, so put the most valuable seat first.
    titles: [],

    // [REQUIRED] Checked BEFORE the allow-list and never overridden by it. An allow-list match
    // passes "Co-Founder & CTO" on "Co-Founder" unless it is denied outright.
    deny_titles: [
      'assistant', 'executive assistant', 'personal assistant', 'pa to', 'office manager',
      'investor', 'partner at .* capital', 'board member', 'non-executive', 'chair',
      'advisor', 'adviser', 'trustee', 'intern',
    ],

    locations: [],                      // [REQUIRED] countries, spelled as the providers spell them
    // [DIAL] where the COMPANY must be. Location alone matches where the PERSON sits, so a UK
    // campaign otherwise fills with UK staff of foreign firms that have no UK office.
    // 'office' = headquartered in or has an office in `locations`; 'hq' = headquartered there.
    company_presence: 'office',
    // Cold email law is not the same everywhere. The UK and US allow B2B cold email with an
    // opt-out; some EU countries (Germany, Austria) require prior consent even for B2B.
    company_size_min: 20,               // [DIAL] below ~20, signal sources return very little
    company_size_max: 500,              // [DIAL]
  },

  // [DIAL] People per company. The tier figure (CLAUDE.md 3.5) is capped by this number.
  stakeholder_cap: 2,
  // [DIAL] true = one person per persona (exec, sales, marketing) before any persona gets a
  // second seat. Turn on whenever more than one persona buys.
  stakeholder_spread: false,

  // -- WHAT COUNTS AS A REAL FIT --------------------------------------------------------------
  icp: {
    classifier: {
      label: '',                        // [REQUIRED] one line, shown in logs
      // [REQUIRED] Describe the BUSINESS MODEL, not just the sector. "Financial services" lets in
      // wealth managers, brokers and funds that merely USE the product.
      fit: '',
      // [REQUIRED] Name the near-misses. This field does most of the work.
      exclude: '',
      // [REQUIRED when copy changes by vertical] Assigned in the same call as the fit verdict.
      // The segment picks the category noun, the competitors and the proof, so keep them narrow.
      segments: {},
      default_segment: '',              // single-vertical campaign: that vertical, never "other"
    },
  },

  // -- COMPANY RESEARCH -----------------------------------------------------------------------
  // Leave it on. This is where the copy gets something TRUE to open with.
  research: {
    enabled: true,
    // [ONE-OFF] Extra questions to ask of the SAME pages, on top of the six core fields
    // (what_they_do, named_clients, client_sectors, positioning, years_active, hiring_now).
    // The pages are already bought, so an extra field is free. Keep the wording free of any one
    // industry's vocabulary.
    extra_fields: {
      // sales_evidence: 'Any evidence of dedicated sales staff, or an empty string if none.',
    },
  },

  // -- SIGNALS --------------------------------------------------------------------------------
  signals: {
    predictleads: true,                 // [DIAL] false if an earlier step already bought this data
    max_companies: 2000,                // [DIAL] hard ceiling on companies looked up
    // [REQUIRED unless you sell sales help] Which open roles count as a hiring signal. Name the
    // roles your offer actually relates to; a hiring opener about the wrong role is a non sequitur.
    hiring_roles: [],
    hiring_max_age_days: 60,            // posted within this many days AND still open
    funding_max_age_days: 365,
    news_max_age_days: 60,
  },

  // -- THE OPENER -----------------------------------------------------------------------------
  // First rung with real, fresh, stored data wins (CLAUDE.md 3.10). Keep the floor rungs
  // (company_context, role_pain_point): they stop a no-signal lead falling to a generic line.
  waterfall_order: [
    'funding', 'hiring', 'tech_stack', 'new_in_role', 'engagement', 'recent_news',
    'colleague', 'company_context', 'role_pain_point', 'generic_fallback',
  ],

  // [REQUIRED] Title keyword -> persona. Picks the pain point when no fact fires.
  title_function_map: {
    // 'founder': 'exec', 'ceo': 'exec', 'head of sales': 'sales', 'marketing': 'marketing',
  },
  // [REQUIRED] Persona -> the pressure of their job, in one sentence. From the persona matrix.
  persona_pain_points: {
    // exec: '...',
    // sales: '...',
  },
  // Per signal: what it means for the buyer and how to bridge it to the offer.
  signal_context: {
    // hiring: { meaning: '...', bridge: '...' },
  },

  // -- COPY -----------------------------------------------------------------------------------
  copy: {
    mode: 'ai',                         // [DIAL] 'ai' (written per lead) | 'template' (pack filled from facts)
    offer: '',                          // [REQUIRED] what the client sells, in one line
    tension: '',                        // [REQUIRED] the problem it solves for the reader
    value_resources: '',                // [REQUIRED] what the call to action offers: a one-pager, a sample list
    // [REQUIRED] One named result per email, a DIFFERENT one each step. Map each proof to the
    // argument it supports. Only proof the client has cleared, in their exact wording.
    proof: [
      // { client: '', result: '', best_for: '' },
    ],
    allow_sender_name: false,           // true only if the client wants their name in the body
    word_cap_email: 80,
    word_cap_linkedin: 60,
    linkedin_all_leads: false,          // [DIAL] true = LinkedIn copy for everyone with a profile
    // A/B tests: change ONE thing per variant. Assigned from dedupe_hash, so a re-run keeps
    // every lead in the same cell.
    variants: [{ id: 'control', share: 1 }],
  },

  // -- SPEND CEILINGS -------------------------------------------------------------------------
  // Checked before every batch of work, not between stages. The run prints expected spend per
  // provider before it starts and stops above these.
  limits: {
    max_leads: 500,
    max_model_spend_usd: 50,            // Claude: classification, research extraction, copy
    confirm_above_usd: 25,              // ask before continuing above this
    max_research_companies: 2000,       // Exa / Parallel lookups
  },

  // -- WHERE IT SENDS -------------------------------------------------------------------------
  // Leave null until the platform campaigns exist. Push is impossible while null.
  outreach: {
    instantly_campaign_id: null,
    heyreach_campaign_id: null,
    heyreach_account_ids: [],           // the LinkedIn senders for THIS campaign
    instantly_key_env: 'INSTANTLY_API_KEY',
    heyreach_key_env: 'HEYREACH_API_KEY',
    review_before_send: true,           // never turn this off
    // [DIAL] Only email addresses a verifier confirmed. Catch-all and risky go to LinkedIn.
    // Turn ON for new domains or any client-supplied list.
    require_verified_email: true,
  },
};
