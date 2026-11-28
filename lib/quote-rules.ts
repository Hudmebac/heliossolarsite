// Evidence rules for the Quote Checker.
//
// Design constraint (decision D-03): nothing here asserts a market figure.
// The checker never says "that price is wrong" or "export is worth X". It says
// one of two things: this claim is unfalsifiable as written, or this quote is
// missing something a defensible quote must contain. Both are checkable from
// the text in front of it, which is why they can be published without an
// evidence base that does not exist yet.

export type Severity = "high" | "medium" | "low";
export type Category = "Missing assumption" | "Language" | "Arithmetic" | "Completeness";

export type RuleHit = {
  ruleId: string;
  category: Category;
  severity: Severity;
  title: string;
  why: string;
  ask: string;
  evidence: string;
  excerpt?: string;
};

export type Rule = {
  id: string;
  category: Category;
  severity: Severity;
  title: string;
  why: string;
  ask: string;
  evidence: string;
  test: (text: string) => string | null; // returns the offending excerpt, or null
};

export type QuoteResult = {
  empty: boolean;
  score: number;
  hits: RuleHit[];
  present: string[];
  missing: string[];
  stats: {
    words: number;
    money: string[];
    years: string[];
    kwp: string | null;
    kwh: string | null;
    selfConsumption: string | null;
  };
};

const money = (t: string) => Array.from(t.matchAll(/£\s?([\d,]+(?:\.\d{1,2})?)/g)).map((m) => m[0].trim());
const numberAfter = (t: string, re: RegExp): string | null => t.match(re)?.[1] ?? null;

function sentenceWith(text: string, index: number, length: number): string {
  const start = Math.max(0, text.lastIndexOf(".", index) + 1);
  const endRaw = text.indexOf(".", index + length);
  const end = endRaw === -1 ? Math.min(text.length, index + length + 80) : endRaw + 1;
  const slice = text.slice(start, end).trim().replace(/\s+/g, " ");
  return slice.length > 220 ? `${slice.slice(0, 217)}…` : slice;
}

function finder(re: RegExp) {
  return (text: string): string | null => {
    const match = re.exec(text);
    if (!match) return null;
    return sentenceWith(text, match.index, match[0].length);
  };
}

// ---------- required elements of a defensible quote ----------
export const REQUIRED = [
  {
    key: "System size (kWp)",
    test: (t: string) => /\d+(\.\d+)?\s?k\s?wp\b/i.test(t),
    ask: "What is the array size in kWp, and what does it produce in year one?",
  },
  {
    key: "Modelled annual generation (kWh)",
    test: (t: string) => /\d[\d,]*\s?kwh\s?(?:\/\s?(?:yr|year|annum)|per\s+(?:year|annum))/i.test(t) || /\bannual\s+(?:output|generation)\b[^.]{0,40}\d/i.test(t),
    ask: "Ask for the modelled annual generation and the tool and assumptions behind it.",
  },
  {
    key: "Self-consumption assumption",
    test: (t: string) => /self[\s-]?consumption|self[\s-]?use|used on[\s-]?site/i.test(t),
    ask: "What percentage of generation is assumed to be used in the home rather than exported?",
  },
  {
    key: "Export rate and scheme",
    test: (t: string) => /export|seg\b|smart export guarantee|feed[\s-]?in/i.test(t),
    ask: "Which export scheme, at what rate, and is that rate fixed or a supplier variable tariff?",
  },
  {
    key: "Electricity unit price used",
    test: (t: string) => /(?:p(?:ence)?\s?per\s?kwh|p\/kwh|\d+(?:\.\d+)?\s?p\b)[^.]{0,30}|unit rate|tariff/i.test(t),
    ask: "Which unit rate and standing charge did the savings calculation use?",
  },
  {
    key: "Total price, itemised",
    test: (t: string) => /total|including vat|inc\.? vat|subtotal/i.test(t),
    ask: "Ask for a single total with VAT stated, and what is excluded.",
  },
  {
    key: "MCS certification",
    test: (t: string) => /\bmcs\b|microgeneration certification/i.test(t),
    ask: "Which MCS certification number covers this installation, and who holds it?",
  },
  {
    key: "DNO notification",
    test: (t: string) => /\bdno\b|distribution network|grid application|g99|g98/i.test(t),
    ask: "Has the network operator been notified, and who is responsible for that application?",
  },
  {
    key: "Scaffolding and access",
    test: (t: string) => /scaffold|access equipment|cherry picker|mewp/i.test(t),
    ask: "Is scaffolding included, and what happens if the roof needs extra work once it is up?",
  },
  {
    key: "Warranty split (product vs workmanship)",
    test: (t: string) => /warrant|guarantee/i.test(t) && /workmanship|installation/i.test(t),
    ask: "How long is the product warranty, separately from the workmanship warranty?",
  },
];

// ---------- language rules ----------
export const RULES: Rule[] = [
  {
    id: "Q-01",
    category: "Language",
    severity: "high",
    title: "Savings framed as a guarantee",
    why: "A saving depends on weather, tariff and how you use the power. Nobody can guarantee it, so the word usually sits next to an estimate that will not be honoured.",
    ask: "Ask them to put the modelled saving in writing as an estimate, with the assumptions listed beside it.",
    evidence: "Depends on: irradiance, self-consumption, tariff, occupancy. All variable.",
    test: finder(/\b(guarantee[ds]?|risk[\s-]?free|assured savings|certain savings)\b/i),
  },
  {
    id: "Q-02",
    category: "Language",
    severity: "high",
    title: "“Up to £X” savings claim",
    why: "“Up to” describes a best case nobody promised you. It is the most common way a weak model is made to look strong.",
    ask: "Ask for the typical case and the worst case, not the ceiling.",
    evidence: "A single figure without a range hides the sensitivity of the model.",
    test: finder(/\b(up to|as much as)\s*£\s?[\d,]+/i),
  },
  {
    id: "Q-03",
    category: "Language",
    severity: "high",
    title: "Payback stated as a fact",
    why: "Payback is an output of assumptions, not a property of the product. Stated bare, it cannot be checked or compared.",
    ask: "Ask for the payback calculation with the self-consumption and export assumptions shown.",
    evidence: "Requires: capital cost, annual saving, tariff trajectory, degradation.",
    test: finder(/\b(pays? (?:for )?itself|paid back|payback(?: period)?(?: of| in| is)?)\b[^.]{0,24}\b\d+(\.\d+)?\s?(?:years?|yrs?)\b/i),
  },
  {
    id: "Q-04",
    category: "Language",
    severity: "high",
    title: "“Free” solar or a “no cost” system",
    why: "Either it is financed (you pay, with interest, over years) or you are signing a roof-rental or power-purchase agreement that assigns your export income to someone else.",
    ask: "Ask which of the three it is: purchase, finance, or roof rental. Get the term length and who owns the export income.",
    evidence: "Three distinct commercial structures; all three are called “free” in the market.",
    test: finder(/\b(free solar|no cost|zero cost|nothing to pay|free system)\b/i),
  },
  {
    id: "Q-05",
    category: "Language",
    severity: "high",
    title: "Future energy prices asserted, not modelled",
    why: "The value case usually leans on prices rising. That is a forecast, and a quote that states it as fact is selling a scenario.",
    ask: "Ask what price trajectory the model used, and what the payback is if prices stay flat.",
    evidence: "Requires: an explicit price scenario, stated as an assumption.",
    test: finder(/\b(prices?|bills?|costs?)\s+(will|are going to|must|can only)\s+(rise|increase|go up|double)\b/i),
  },
  {
    id: "Q-06",
    category: "Language",
    severity: "medium",
    title: "Urgency or expiry pressure",
    why: "A genuine price is a price tomorrow. Artificial deadlines exist to stop you comparing.",
    ask: "Ask for the same price in writing with a 30-day validity.",
    evidence: "None needed: the claim is about the offer, not the technology.",
    test: finder(/\b(today only|expires? (?:today|tonight|soon)|limited time|sign today|last chance|offer ends)\b/i),
  },
  {
    id: "Q-07",
    category: "Language",
    severity: "medium",
    title: "Unqualified superlative",
    why: "“Best”, “cheapest” and “number one” are unverifiable without a stated basis and date.",
    ask: "Ask which independent comparison, from which date, puts them first.",
    evidence: "A superlative needs a named, dated source to mean anything.",
    test: finder(/\b(best|cheapest|number one|#1|market[\s-]?leading|uk'?s leading)\b/i),
  },
  {
    id: "Q-08",
    category: "Language",
    severity: "medium",
    title: "Grant or funding claim without a scheme name",
    why: "Grants come and go, and eligibility is specific. A claim without a scheme name cannot be checked and is often misremembered.",
    ask: "Ask for the exact scheme name, the eligibility criteria and who applies.",
    evidence: "Requires: named scheme plus current eligibility criteria.",
    test: finder(/\b(grant|funding|subsidy|government scheme)\b/i),
  },
  {
    id: "Q-09",
    category: "Language",
    severity: "medium",
    title: "Battery sold on payback alone",
    why: "A battery's economics turn almost entirely on how much of your generation you would otherwise export cheaply. Without that ratio the payback is decorative.",
    ask: "Ask what self-consumption percentage the battery payback assumes, and what it is without the battery.",
    evidence: "Requires: self-consumption before and after, plus the export rate forgone.",
    test: (t: string) =>
      /batter/i.test(t) && /\b(payback|pays? for itself|save|saving)\b/i.test(t)
        ? sentenceWith(t, t.search(/batter/i), 7)
        : null,
  },
  {
    id: "Q-10",
    category: "Language",
    severity: "low",
    title: "Export income described as guaranteed",
    why: "Export payments are made by a supplier under a scheme, at rates that can change. They are not a fixed annuity.",
    ask: "Ask which supplier, which rate, and for how long it is fixed.",
    evidence: "Requires: scheme terms and the supplier's current rate.",
    test: finder(/\b(sell (?:back|your)|get paid for|export (?:income|payments?))\b[^.]{0,40}\b(guaranteed|fixed|locked)\b/i),
  },
  {
    id: "Q-11",
    category: "Language",
    severity: "low",
    title: "Vague quantity where a number is needed",
    why: "“Significant savings” and “substantial returns” are placeholders standing where a model should be.",
    ask: "Ask them to replace the adjective with a number and its assumption.",
    evidence: "An adjective cannot be audited; a number with an assumption can.",
    test: finder(/\b(significant|substantial|huge|massive|enormous)\s+(savings?|returns?|reduction)\b/i),
  },
];

// ---------- arithmetic: only uses numbers the quote itself supplies ----------
function arithmeticChecks(text: string): { hits: RuleHit[]; stats: QuoteResult["stats"] } {
  const hits: RuleHit[] = [];
  const moneyValues = money(text).map((m) => Number(m.replace(/[£,\s]/g, ""))).filter((n) => Number.isFinite(n) && n > 0);

  const kwp = numberAfter(text, /(\d+(?:\.\d+)?)\s?k\s?wp\b/i);
  const kwhYear =
    numberAfter(text, /(\d[\d,]*)\s?kwh\s?(?:\/\s?(?:yr|year|annum)|per\s+(?:year|annum))/i) ??
    numberAfter(text, /annual\s+(?:output|generation)[^.\d]{0,20}(\d[\d,]*)\s?kwh/i);
  const selfConsumption = numberAfter(text, /(\d{1,3}(?:\.\d+)?)\s?%\s?(?:self[\s-]?consumption|self[\s-]?use|used on[\s-]?site)/i);

  // Yield sanity: kWh per kWp per year. Wide band; outside it, the model is
  // almost certainly wrong or the units are mismatched.
  if (kwp && kwhYear) {
    const k = Number(kwp);
    const yearKwh = Number(kwhYear.replace(/,/g, ""));
    if (k > 0 && yearKwh > 0) {
      const yieldPerKwp = Math.round(yearKwh / k);
      if (yieldPerKwp < 600 || yieldPerKwp > 1400) {
        hits.push({
          ruleId: "Q-12",
          category: "Arithmetic",
          severity: "high",
          title: `Implied yield of ${yieldPerKwp} kWh per kWp is outside the plausible band`,
          why: `The quote implies ${yearKwh.toLocaleString()} kWh a year from ${k} kWp. UK arrays normally land far inside 600–1400 kWh per kWp, so either a figure is wrong or the units are mixed up.`,
          ask: "Ask them to reconcile the array size and the annual generation, and to name the modelling tool.",
          evidence: "Internal consistency check across two figures the quote itself supplied.",
        });
      }
    }
  }

  // Payback consistency: years × annual saving should approximate the price.
  const years = numberAfter(
    text,
    /(?:payback|pays? (?:for )?itself|paid back)[^.]{0,30}?(\d+(?:\.\d+)?)\s?(?:years?|yrs?)/i,
  );
  const annualSaving = numberAfter(text, /(?:save|saving|savings)\s*(?:of|:)?\s*£\s?([\d,]+)/i);
  if (years && annualSaving && moneyValues.length) {
    const impliedCost = Number(years) * Number(annualSaving.replace(/,/g, ""));
    const stated = Math.max(...moneyValues);
    if (stated > 0 && Math.abs(impliedCost - stated) / stated > 0.3) {
      hits.push({
        ruleId: "Q-13",
        category: "Arithmetic",
        severity: "medium",
        title: "The payback does not reconcile with the price",
        why: `A ${Number(years)}-year payback at £${Number(annualSaving.replace(/,/g, "")).toLocaleString()} a year implies a cost of about £${Math.round(impliedCost).toLocaleString()}, but the largest figure in the quote is £${stated.toLocaleString()}. One of the three numbers is doing different work.`,
        ask: "Ask them to show the arithmetic: annual saving × years = what, and against which total cost.",
        evidence: "Pure arithmetic on three figures the quote supplied.",
      });
    }
  }

  const battery = /batter/i.test(text);
  if (battery && !selfConsumption) {
    hits.push({
      ruleId: "Q-14",
      category: "Missing assumption",
      severity: "medium",
      title: "Battery economics with no self-consumption figure",
      why: "The battery's value is the difference between using your own generation and exporting it. Without that ratio, any saving quoted is a guess.",
      ask: "Ask for the self-consumption percentage assumed with and without the battery.",
      evidence: "Requires: self-consumption ratio and the export rate forgone.",
    });
  }

  return {
    hits,
    stats: {
      words: (text.match(/\S+/g) || []).length,
      money: money(text).slice(0, 8),
      years: Array.from(text.matchAll(/\b(\d+(?:\.\d+)?)\s?(?:years?|yrs?)\b/gi)).map((m) => m[0]).slice(0, 6),
      kwp,
      kwh: kwhYear,
      selfConsumption,
    },
  };
}

export function checkQuote(input: string): QuoteResult {
  const text = input.replace(/\s+/g, " ").trim();
  const empty: QuoteResult = {
    empty: true,
    score: 0,
    hits: [],
    present: [],
    missing: [],
    stats: { words: 0, money: [], years: [], kwp: null, kwh: null, selfConsumption: null },
  };
  if (text.length < 40) return empty;

  const present: string[] = [];
  const missing: string[] = [];
  for (const item of REQUIRED) {
    if (item.test(text)) present.push(item.key);
    else missing.push(item.key);
  }

  const hits: RuleHit[] = [];
  for (const rule of RULES) {
    const excerpt = rule.test(text);
    if (excerpt) {
      hits.push({
        ruleId: rule.id,
        category: rule.category,
        severity: rule.severity,
        title: rule.title,
        why: rule.why,
        ask: rule.ask,
        evidence: rule.evidence,
        excerpt,
      });
    }
  }

  const arithmetic = arithmeticChecks(text);
  hits.push(...arithmetic.hits);

  for (const key of missing) {
    hits.push({
      ruleId: `M-${key.slice(0, 4).toUpperCase()}`,
      category: "Completeness",
      severity: key.includes("Self-consumption") || key.includes("Export") || key.includes("MCS") ? "high" : "medium",
      title: `Missing: ${key.toLowerCase()}`,
      why: "A quote that cannot state this cannot be compared with any other quote, and cannot be checked later if the numbers disappoint.",
      ask: REQUIRED.find((r) => r.key === key)?.ask || "Ask for this in writing.",
      evidence: "Structural requirement of a comparable quote.",
    });
  }

  const weight = { high: 12, medium: 6, low: 2 } as const;
  const penalty = hits.reduce((sum, hit) => sum + weight[hit.severity], 0);
  const score = Math.max(0, Math.min(100, 100 - penalty));

  const order = { high: 0, medium: 1, low: 2 } as const;
  hits.sort((a, b) => order[a.severity] - order[b.severity]);

  // Only stats comes from the arithmetic pass; spreading the whole object here
  // would silently replace `hits` with the arithmetic subset.
  return { empty: false, score, hits, present, missing, stats: arithmetic.stats };
}

export const SAMPLE_QUOTE = `Dear homeowner,
Following our survey, we are pleased to offer a 12 panel system (5.2kWp) that will generate 8,400kWh per year.
Your system is guaranteed to save you up to £1,850 per year on your electricity bill as energy prices will continue to rise.
The system pays for itself in 4 years, and the battery means you can sell back everything you export for guaranteed income.
Total cost including VAT: £9,995. This price is today only and includes our best inverter.
We are the UK's leading installer and the price is fully inclusive.
Battery: 10kWh storage.`;
