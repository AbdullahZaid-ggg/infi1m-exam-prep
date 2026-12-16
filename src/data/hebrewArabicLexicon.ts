export interface LexiconEntry {
  he: string;
  ar: string;
  en: string;
  pos: 'proof-connector' | 'quantifier' | 'math-term' | 'verb' | 'noun' | 'phrase';
  note: string;
}

export const HEBREW_ARABIC_LEXICON: Record<string, LexiconEntry> = {
  // Quantifiers & Logic
  'לכל': { he: 'לכל', ar: 'لكلّ', en: 'for every / for all', pos: 'quantifier', note: 'Universal quantifier (∀). Always precedes the variable, e.g. לכל ε > 0.' },
  'קיים': { he: 'קיים', ar: 'يوجد (مذكر)', en: 'there exists (m.)', pos: 'quantifier', note: 'Existential quantifier (∃) for masculine nouns like N, M, δ.' },
  'קיימת': { he: 'קיימת', ar: 'توجد (مؤنث)', en: 'there exists (f.)', pos: 'quantifier', note: 'Existential quantifier (∃) for feminine nouns like סדרה, תת-סדרה, סביבה.' },
  'קיימים': { he: 'קיימים', ar: 'يوجد (جمع)', en: 'there exist (pl.)', pos: 'quantifier', note: 'Plural existential quantifier.' },
  'יהי': { he: 'יהי', ar: 'ليكن', en: 'let (m.)', pos: 'verb', note: 'Standard proof opening to fix an arbitrary element: "יהי ε > 0".' },
  'תהי': { he: 'תהי', ar: 'لتكن', en: 'let (f.)', pos: 'verb', note: 'Standard proof opening for feminine nouns: "תהי a_n סדרה...".' },
  'יהיו': { he: 'יהיו', ar: 'ليكن (جمع)', en: 'let (pl.)', pos: 'verb', note: 'Plural "let", e.g., "יהיו a_n, b_n סדרות מתכנסות".' },
  'כך': { he: 'כך', ar: 'بحيث / هكذا', en: 'such / thus', pos: 'proof-connector', note: 'Usually appears in "כך ש..." (such that / بحيث أن).' },
  'כך ש': { he: 'כך ש', ar: 'بحيث أن', en: 'such that (s.t.)', pos: 'phrase', note: 'Connects an existential variable to its condition: "קיים N כך שלכל n > N...".' },
  'אם': { he: 'אם', ar: 'إذا', en: 'if', pos: 'proof-connector', note: 'Conditional hypothesis.' },
  'אז': { he: 'אז', ar: 'فإنّ / إذن', en: 'then', pos: 'proof-connector', note: 'Consequence of an "אם" statement.' },
  'אם ורק אם': { he: 'אם ורק אם', ar: 'إذا وفقط إذا', en: 'if and only if (iff)', pos: 'phrase', note: 'Logical equivalence (⟺). Requires proving both directions!' },
  'או': { he: 'או', ar: 'أو', en: 'or', pos: 'proof-connector', note: 'Logical disjunction (inclusive or in math).' },
  'וגם': { he: 'וגם', ar: 'وأيضاً / و', en: 'and also', pos: 'proof-connector', note: 'Logical conjunction.' },
  'לא': { he: 'לא', ar: 'لا / ليس', en: 'not', pos: 'proof-connector', note: 'Negation.' },
  'אינו': { he: 'אינו', ar: 'ليس', en: 'is not (m.)', pos: 'proof-connector', note: 'Negation of a masculine subject.' },
  'אינה': { he: 'אינה', ar: 'ليست', en: 'is not (f.)', pos: 'proof-connector', note: 'Negation of a feminine subject.' },

  // Dr. Censor's Proof Verbs & Connectors
  'נגדיר': { he: 'נגדיר', ar: 'نعرّف', en: 'we define', pos: 'verb', note: 'Used when introducing a new object/sequence by formula (vs. נסמן for naming).' },
  'נסמן': { he: 'נסמן', ar: 'نرمز بـ / لنرمز', en: 'we denote', pos: 'verb', note: 'Dr. Censor distinguishes נסמן (giving a symbol/name) from נגדיר (defining).' },
  'נבחר': { he: 'נבחר', ar: 'نختار', en: 'we choose', pos: 'verb', note: 'Choosing a specific ε, N, or index.' },
  'נניח': { he: 'נניח', ar: 'نفترض', en: 'we assume / suppose', pos: 'verb', note: 'Opening an assumption or contradiction proof.' },
  'בשלילה': { he: 'בשלילה', ar: 'بالخلف / بالتناقض', en: 'by contradiction', pos: 'phrase', note: 'Proof by contradiction: "נניח בשלילה כי...".' },
  'סתירה': { he: 'סתירה', ar: 'تناقض', en: 'contradiction', pos: 'noun', note: 'Marks the contradiction reached in a proof by contradiction.' },
  'נבדוק': { he: 'נבדוק', ar: 'نفحص / نتحقق', en: 'we check', pos: 'verb', note: 'Verifying a condition or base case.' },
  'נוכיח': { he: 'נוכיח', ar: 'نبرهن', en: 'we will prove', pos: 'verb', note: 'Stating the proof goal.' },
  'צריך': { he: 'צריך', ar: 'يجب', en: 'need / must', pos: 'verb', note: 'Often in צ"ל (צריך להוכיח = need to prove).' },
  'להוכיח': { he: 'להוכיח', ar: 'أن نبرهن', en: 'to prove', pos: 'verb', note: 'Infinitive "to prove".' },
  'מתקיים': { he: 'מתקיים', ar: 'يتحقّق', en: 'holds / is satisfied', pos: 'verb', note: 'Very common: "אז מתקיים |a_n - L| < ε".' },
  'מתקיימת': { he: 'מתקיימת', ar: 'تتحقّق', en: 'holds (f.)', pos: 'verb', note: 'Feminine form of מתקיים.' },
  'נובע': { he: 'נובע', ar: 'ينتج', en: 'follows / implies', pos: 'verb', note: 'Logical deduction: "מכאן נובע ש...".' },
  'מכאן': { he: 'מכאן', ar: 'من هنا', en: 'from here / hence', pos: 'proof-connector', note: 'Transition to conclusion.' },
  'לכן': { he: 'לכן', ar: 'لذلك / إذن', en: 'therefore', pos: 'proof-connector', note: 'Standard deduction connector.' },
  'כיוון': { he: 'כיוון', ar: 'بما أنّ', en: 'since / because', pos: 'proof-connector', note: 'Usually "כיוון ש..." (since).' },
  'מאחר': { he: 'מאחר', ar: 'بما أنّ / نظراً لأنّ', en: 'since / given that', pos: 'proof-connector', note: 'Usually "מאחר ש..." (since).' },
  'כי': { he: 'כי', ar: 'أنّ / لأنّ', en: 'that / because', pos: 'proof-connector', note: 'Introduces a clause or reason.' },
  'על': { he: 'על', ar: 'على', en: 'on / upon', pos: 'proof-connector', note: 'Often in "על פי" (according to).' },
  'על פי': { he: 'על פי', ar: 'بحسب / وفقاً لـ', en: 'according to / by', pos: 'phrase', note: 'Citing a theorem: "על פי משפט הסנדוויץ\'...".' },
  'לפי': { he: 'לפי', ar: 'بحسب / وفقاً لـ', en: 'according to / by', pos: 'proof-connector', note: 'Same as על פי: "לפי הגדרה".' },
  'כלומר': { he: 'כלומר', ar: 'أي / بمعنى آخر', en: 'that is / i.e.', pos: 'proof-connector', note: 'Restating an expression equivalently.' },
  'זאת': { he: 'זאת', ar: 'هذه / ذلك', en: 'this (f.)', pos: 'proof-connector', note: 'Appears in "זאת אומרת" (meaning).' },
  'אומרת': { he: 'אומרת', ar: 'تقول / تعني', en: 'says / means', pos: 'verb', note: 'In "זאת אומרת" = یعنی / that is to say.' },
  'בהכרח': { he: 'בהכרח', ar: 'بالضرورة', en: 'necessarily', pos: 'proof-connector', note: 'Crucial in true/false questions!' },
  'אך': { he: 'אך', ar: 'لكن / ولكن', en: 'but / however', pos: 'proof-connector', note: 'Contrast connector.' },
  'אבל': { he: 'אבל', ar: 'لكن', en: 'but', pos: 'proof-connector', note: 'Contrast connector.' },
  'למרות': { he: 'למרות', ar: 'بالرغم من', en: 'despite / although', pos: 'proof-connector', note: 'Concessive connector.' },
  'באופן': { he: 'באופן', ar: 'بشكل', en: 'in a ... manner', pos: 'proof-connector', note: 'E.g. "באופן דומה" (similarly), "באופן כללי" (in general).' },
  'דומה': { he: 'דומה', ar: 'مشابه', en: 'similar', pos: 'proof-connector', note: 'In "באופן דומה" = بشكل مشابه.' },
  'בפרט': { he: 'בפרט', ar: 'وبشكل خاص', en: 'in particular', pos: 'proof-connector', note: 'Specializing a general statement.' },
  'כלל': { he: 'כלל', ar: 'قاعدة / مبدأ', en: 'rule / at all', pos: 'noun', note: 'E.g., "כלל הסנדוויץ\'" (Squeeze rule) or "בכלל" (at all).' },
  'יחד': { he: 'יחד', ar: 'معاً', en: 'together', pos: 'proof-connector', note: 'E.g. "יחד עם זאת" (at the same time).' },
  'עבור': { he: 'עבור', ar: 'من أجل / لـ', en: 'for', pos: 'proof-connector', note: 'E.g. "עבור n > N".' },
  'בין': { he: 'בין', ar: 'بين', en: 'between', pos: 'proof-connector', note: 'Interval or comparison.' },
  'לפחות': { he: 'לפחות', ar: 'على الأقل', en: 'at least', pos: 'phrase', note: 'Lower bound on count/value.' },
  'לכל היותר': { he: 'לכל היותר', ar: 'على الأكثر', en: 'at most', pos: 'phrase', note: 'Upper bound on count/value.' },
  'בדיוק': { he: 'בדיוק', ar: 'بالضبط', en: 'exactly', pos: 'proof-connector', note: 'Exact equality or count.' },
  'מספיק': { he: 'מספיק', ar: 'يكفي / كافٍ', en: 'sufficient / enough', pos: 'proof-connector', note: 'In "לכל n מספיק גדול" (for all sufficiently large n).' },
  'גדול': { he: 'גדול', ar: 'كبير', en: 'large / greater', pos: 'math-term', note: 'גדול מ- = أكبر من.' },
  'קטן': { he: 'קטן', ar: 'صغير', en: 'small / less', pos: 'math-term', note: 'קטן מ- = أصغر من.' },
  'שווה': { he: 'שווה', ar: 'يساوي', en: 'equals', pos: 'math-term', note: 'Equality (=).' },
  'שונה': { he: 'שונה', ar: 'مختلف / لا يساوي', en: 'different / not equal', pos: 'math-term', note: 'E.g., "שונה מאפס" (nonzero).' },
  'חיובי': { he: 'חיובי', ar: 'موجب', en: 'positive (> 0)', pos: 'math-term', note: 'Strictly greater than 0!' },
  'שלילי': { he: 'שלילי', ar: 'سالب', en: 'negative (< 0)', pos: 'math-term', note: 'Strictly less than 0!' },
  'אי-שלילי': { he: 'אי-שלילי', ar: 'غير سالب (≥ 0)', en: 'non-negative (≥ 0)', pos: 'math-term', note: 'Includes 0!' },
  'מש"ל': { he: 'מש"ל', ar: 'وهو المطلوب إثباته (Q.E.D.)', en: 'Q.E.D.', pos: 'phrase', note: 'מה שהיה להוכיח — end of proof.' },
  'צ"ל': { he: 'צ"ל', ar: 'المطلوب إثباته', en: 'Need to prove (RTP)', pos: 'phrase', note: 'צריך להוכיח — state clearly at start of proof!' },

  // Core Infinitesimal Calculus 1M Terms
  'סדרה': { he: 'סדרה', ar: 'متتالية', en: 'sequence', pos: 'math-term', note: 'Function from ℕ to ℝ: (a_n).' },
  'סדרות': { he: 'סדרות', ar: 'متتاليات', en: 'sequences', pos: 'math-term', note: 'Plural of סדרה.' },
  'תת-סדרה': { he: 'תת-סדרה', ar: 'متتالية جزئية', en: 'subsequence', pos: 'math-term', note: 'a_{n_k} where n_1 < n_2 < ... are strictly increasing indices.' },
  'גבול': { he: 'גבול', ar: 'نهاية', en: 'limit', pos: 'math-term', note: 'lim_{n→∞} a_n = L.' },
  'גבולות': { he: 'גבולות', ar: 'نهايات', en: 'limits', pos: 'math-term', note: 'Plural of גבול.' },
  'מתכנסת': { he: 'מתכנסת', ar: 'متقاربة', en: 'convergent (f.)', pos: 'math-term', note: 'Has a finite limit L ∈ ℝ.' },
  'מתכנס': { he: 'מתכנס', ar: 'متقارب', en: 'convergent (m.)', pos: 'math-term', note: 'Masculine form (e.g., טור מתכנס).' },
  'מתבדרת': { he: 'מתבדרת', ar: 'متباعدة', en: 'divergent (f.)', pos: 'math-term', note: 'Does not converge to a finite limit (includes ±∞ and oscillating).' },
  'חסומה': { he: 'חסומה', ar: 'محدودة', en: 'bounded (f.)', pos: 'math-term', note: '∃M > 0 such that ∀n, |a_n| ≤ M.' },
  'חסום': { he: 'חסום', ar: 'محدود', en: 'bounded (m.)', pos: 'math-term', note: 'Masculine form.' },
  'מלעיל': { he: 'מלעיל', ar: 'من الأعلى', en: 'from above', pos: 'math-term', note: 'חסומה מלעיל = bounded from above (∃M: a_n ≤ M).' },
  'מלרע': { he: 'מלרע', ar: 'من الأسفل', en: 'from below', pos: 'math-term', note: 'חסומה מלרע = bounded from below (∃m: a_n ≥ m).' },
  'מלמטה': { he: 'מלמטה', ar: 'من الأسفل', en: 'from below', pos: 'math-term', note: 'E.g. "חסום מלמטה ע\"י מספר חיובי".' },
  'מלמעלה': { he: 'מלמעלה', ar: 'من الأعلى', en: 'from above', pos: 'math-term', note: 'Same as מלעיל.' },
  'מונוטונית': { he: 'מונוטונית', ar: 'رتيبة', en: 'monotone', pos: 'math-term', note: 'Either non-decreasing (עולה) or non-increasing (יורדת).' },
  'עולה': { he: 'עולה', ar: 'تصاعدية / متزايدة', en: 'increasing', pos: 'math-term', note: 'a_{n+1} ≥ a_n (or > for עולה ממש).' },
  'יורדת': { he: 'יורדת', ar: 'تنازلية / متناقصة', en: 'decreasing', pos: 'math-term', note: 'a_{n+1} ≤ a_n (or < for יורדת ממש).' },
  'ממש': { he: 'ממש', ar: 'تماماً / بشكل صارم', en: 'strictly', pos: 'math-term', note: 'עולה ממש = strictly increasing (a_{n+1} > a_n).' },
  'סופרמום': { he: 'סופרמום', ar: 'الحد الأعلى الأدنى (Supremum)', en: 'supremum (LUB)', pos: 'math-term', note: 'Least upper bound (חסם עליון).' },
  'אינפימום': { he: 'אינפימום', ar: 'الحد الأدنى الأعلى (Infimum)', en: 'infimum (GLB)', pos: 'math-term', note: 'Greatest lower bound (חסם תחתון).' },
  'חסם': { he: 'חסם', ar: 'حد / قيد', en: 'bound', pos: 'math-term', note: 'חסם עליון (upper bound) / חסם תחתון (lower bound).' },
  'ערך': { he: 'ערך', ar: 'قيمة', en: 'value', pos: 'math-term', note: 'ערך מוחלט = القيمة المطلقة (absolute value).' },
  'מוחלט': { he: 'מוחלט', ar: 'مطلق', en: 'absolute', pos: 'math-term', note: 'ערך מוחלט |x|.' },
  'סביבה': { he: 'סביבה', ar: 'جوار', en: 'neighborhood', pos: 'math-term', note: 'ε-neighborhood of L: (L - ε, L + ε).' },
  'קטע': { he: 'קטע', ar: 'مجال / فترة', en: 'interval', pos: 'math-term', note: 'קטע סגור [a,b], קטע פתוח (a,b).' },
  'אי-שוויון': { he: 'אי-שוויון', ar: 'متباينة', en: 'inequality', pos: 'math-term', note: 'אי-שוויון המשולש = Triangle Inequality.' },
  'המשולש': { he: 'המשולש', ar: 'المثلث', en: 'the triangle', pos: 'math-term', note: '|a + b| ≤ |a| + |b|.' },
  'מבחן': { he: 'מבחן', ar: 'اختبار', en: 'test', pos: 'math-term', note: 'מבחן המנה (Ratio test), מבחן השורש (Root test).' },
  'המנה': { he: 'המנה', ar: 'النسبة / القسمة', en: 'the ratio / quotient', pos: 'math-term', note: 'lim |a_{n+1}/a_n|.' },
  'השורש': { he: 'השורש', ar: 'الجذر', en: 'the root', pos: 'math-term', note: 'lim |a_n|^{1/n}.' },
  'ממוצע': { he: 'ממוצע', ar: 'متوسط', en: 'mean / average', pos: 'math-term', note: 'ממוצע חשבוני (arithmetic) vs ממוצע הנדסי (geometric).' },
  'הנדסית': { he: 'הנדסית', ar: 'هندسية', en: 'geometric', pos: 'math-term', note: 'סדרה הנדסית = geometric sequence (a_n = a_1 q^{n-1}).' },
  'מונה': { he: 'מונה', ar: 'بسط', en: 'numerator', pos: 'math-term', note: 'Top of a fraction.' },
  'מכנה': { he: 'מכנה', ar: 'مقام', en: 'denominator', pos: 'math-term', note: 'Bottom of a fraction (must be bounded away from 0!).' },
  'אפס': { he: 'אפס', ar: 'صفر', en: 'zero', pos: 'math-term', note: '0.' },
  'אינסוף': { he: 'אינסוף', ar: 'لانهاية', en: 'infinity (∞)', pos: 'math-term', note: 'במובן הרחב = in the wide sense (±∞).' },
  'ממשי': { he: 'ממשי', ar: 'حقيقي', en: 'real (∈ ℝ)', pos: 'math-term', note: 'מספר ממשי.' },
  'טבעי': { he: 'טבעי', ar: 'طبيعي (∈ ℕ)', en: 'natural', pos: 'math-term', note: 'מספר טבעי.' },
  'רציונלי': { he: 'רציונלי', ar: 'نسبي (∈ ℚ)', en: 'rational', pos: 'math-term', note: 'p/q with integers p, q ≠ 0.' },
  'הוכחה': { he: 'הוכחה', ar: 'برهان', en: 'proof', pos: 'noun', note: 'Formal mathematical proof.' },
  'טענה': { he: 'טענה', ar: 'ادّعاء / قضية', en: 'claim / proposition', pos: 'noun', note: 'A statement to prove or disprove.' },
  'משפט': { he: 'משפט', ar: 'نظرية / مبرهنة', en: 'theorem', pos: 'noun', note: 'Major proven result.' },
  'הגדרה': { he: 'הגדרה', ar: 'تعريف', en: 'definition', pos: 'noun', note: 'Exact mathematical definition.' },
  'דוגמה': { he: 'דוגמה', ar: 'مثال', en: 'example', pos: 'noun', note: 'דוגמה נגדית = counterexample (مثال مضاد).' },
  'נגדית': { he: 'נגדית', ar: 'مضاد', en: 'counter-', pos: 'noun', note: 'One counterexample suffices to disprove a ∀ statement!' },
  'הפרכה': { he: 'הפרכה', ar: 'دحض / نقض', en: 'disproof / refutation', pos: 'noun', note: 'Showing a claim is false.' },
  'באינדוקציה': { he: 'באינדוקציה', ar: 'بالاستقراء الرياضي', en: 'by induction', pos: 'phrase', note: 'Base case (בסיס) + Hypothesis (הנחת אינדוקציה) + Step (צעד).' },
  'בסיס': { he: 'בסיס', ar: 'أساس (الاستقراء)', en: 'base case', pos: 'math-term', note: 'First step of induction (usually n=1).' },
  'צעד': { he: 'צעד', ar: 'خطوة', en: 'step', pos: 'noun', note: 'Induction step n → n+1.' },
  'שאיפה': { he: 'שאיפה', ar: 'اقتراب / أيلولة', en: 'approaching / tending', pos: 'math-term', note: 'שואף ל- = يقترب من / يؤول إلى.' },
  'שואפת': { he: 'שואפת', ar: 'تؤول إلى / تقترب من', en: 'tends to (f.)', pos: 'verb', note: 'a_n שואפת ל-L.' },
  'קבוצה': { he: 'קבוצה', ar: 'مجموعة', en: 'set', pos: 'math-term', note: 'Mathematical set A ⊆ ℝ.' },
  'ריקה': { he: 'ריקה', ar: 'فارغة', en: 'empty', pos: 'math-term', note: 'קבוצה לא ריקה = non-empty set.' },
  'איבר': { he: 'איבר', ar: 'عنصر / حد', en: 'element / term', pos: 'math-term', note: 'Element of a set or term of a sequence.' },
  'איברים': { he: 'איברים', ar: 'عناصر / حدود', en: 'elements / terms', pos: 'math-term', note: 'Plural of איבר.' },
  'סופי': { he: 'סופי', ar: 'منتهٍ / محدود العدد', en: 'finite', pos: 'math-term', note: 'מספר סופי של איברים = finite number of terms.' },
  'אינסופי': { he: 'אינסופי', ar: 'لانهائي', en: 'infinite', pos: 'math-term', note: 'אינסוף איברים.' },
  'אקסיומת': { he: 'אקסיומת', ar: 'مسلّمة', en: 'axiom of', pos: 'math-term', note: 'אקסיומת השלמות = Completeness Axiom.' },
  'השלמות': { he: 'השלמות', ar: 'الاكتمال', en: 'completeness', pos: 'math-term', note: 'Every non-empty set bounded above has a supremum in ℝ.' },
  'קנטור': { he: 'קנטור', ar: 'كانتور', en: 'Cantor', pos: 'math-term', note: 'הלמה של קנטור (Nested Intervals Lemma).' },
  'קושי': { he: 'קושי', ar: 'كوشي', en: 'Cauchy', pos: 'math-term', note: 'סדרת קושי: ∀ε>0 ∃N ∀m,n>N |a_n - a_m| < ε.' },
  'בולצאנו-ויירשטראס': { he: 'בולצאנו-ויירשטראס', ar: 'بولزانو-فايرشتراس', en: 'Bolzano-Weierstrass', pos: 'math-term', note: 'Every bounded sequence has a convergent subsequence.' },
  'צזארו': { he: 'צזארו', ar: 'تشيزارو', en: 'Cesàro', pos: 'math-term', note: 'If a_n → L, then (a_1+...+a_n)/n → L.' },
  'סנדוויץ': { he: 'סנדוויץ', ar: 'الساندويتش (الحصر)', en: 'Sandwich / Squeeze', pos: 'math-term', note: 'a_n ≤ b_n ≤ c_n and a_n, c_n → L ⟹ b_n → L.' },
  'קשקוש': { he: 'קשקוש', ar: 'هراء / خطأ فادح', en: 'nonsense', pos: 'phrase', note: 'Dr. Censor\'s famous "קשקוש בלבוש" for illegal algebra/logic!' },
  'בלבוש': { he: 'בלבוש', ar: 'مُزخرَف (تعبير شائع)', en: 'dressed up (idiom)', pos: 'phrase', note: 'Part of "קשקוש בלבוש".' },
  'יחיד': { he: 'יחיד', ar: 'وحيد', en: 'unique', pos: 'math-term', note: 'יחידות הגבול = uniqueness of the limit.' },
  'מספר': { he: 'מספר', ar: 'عدد', en: 'number', pos: 'math-term', note: 'מספר ממשי / טבעי / חיובי.' },
  'שלם': { he: 'שלם', ar: 'صحيح', en: 'integer', pos: 'math-term', note: 'מספר שלם (∈ ℤ).' },
  'נקודה': { he: 'נקודה', ar: 'نقطة', en: 'point', pos: 'math-term', note: 'נקודת הצטברות / נקודה על הישר.' },
  'גבול חלקי': { he: 'גבול חלקי', ar: 'نهاية جزئية', en: 'subsequential limit', pos: 'math-term', note: 'Limit of a convergent subsequence.' },
  'עליון': { he: 'עליון', ar: 'أعلى / علوي', en: 'upper', pos: 'math-term', note: 'גבול עליון (limsup), חסם עליון (upper bound).' },
  'תחתון': { he: 'תחתון', ar: 'أدنى / سفلي', en: 'lower', pos: 'math-term', note: 'גבול תחתון (liminf), חסם תחתון (lower bound).' },
  'אריתמטיקה': { he: 'אריתמטיקה', ar: 'حساب / عمليات حسابية', en: 'arithmetic', pos: 'math-term', note: 'אריתמטיקה של גבולות = Limit Laws.' },
  'חלוקה': { he: 'חלוקה', ar: 'قسمة', en: 'division', pos: 'math-term', note: 'Watch out for division by 0!' },
  'כפל': { he: 'כפל', ar: 'ضرب', en: 'multiplication', pos: 'math-term', note: 'Product of sequences.' },
  'חיבור': { he: 'חיבור', ar: 'جمع', en: 'addition', pos: 'math-term', note: 'Sum of sequences.' },
  'חיסור': { he: 'חיסור', ar: 'طرح', en: 'subtraction', pos: 'math-term', note: 'Difference of sequences.' },
  'מסקנה': { he: 'מסקנה', ar: 'استنتاج / نتيجة', en: 'corollary / conclusion', pos: 'noun', note: 'Direct consequence of a theorem.' },
  'למה': { he: 'למה', ar: 'ليما (مبرهنة مساعدة)', en: 'lemma', pos: 'noun', note: 'Helper theorem (e.g., הלמה של קנטור).' },
  'נשים': { he: 'נשים', ar: 'نضع / نلاحظ', en: 'we note / put', pos: 'verb', note: 'In "נשים לב ש..." (we note that...).' },
  'לב': { he: 'לב', ar: 'انتباه (في: نلاحظ)', en: 'attention (in נשים לב)', pos: 'phrase', note: 'נשים לב = نلاحظ أن (note that).' },
  'כעת': { he: 'כעת', ar: 'الآن', en: 'now', pos: 'proof-connector', note: 'Moving to the next step of the proof.' },
  'ראשית': { he: 'ראשית', ar: 'أولاً', en: 'firstly', pos: 'proof-connector', note: 'First step.' },
  'שנית': { he: 'שנית', ar: 'ثانياً', en: 'secondly', pos: 'proof-connector', note: 'Second step.' },
  'לבסוף': { he: 'לבסוף', ar: 'أخيراً', en: 'finally', pos: 'proof-connector', note: 'Final step.' },
  'כדי': { he: 'כדי', ar: 'لكي / من أجل', en: 'in order to', pos: 'proof-connector', note: 'כדי להוכיח = in order to prove.' },
  'מקרה': { he: 'מקרה', ar: 'حالة', en: 'case', pos: 'noun', note: 'חלוקה למקרים = splitting into cases.' },
  'מקרים': { he: 'מקרים', ar: 'حالات', en: 'cases', pos: 'noun', note: 'Case analysis (e.g., L = 0 vs L ≠ 0).' },
  'סופית': { he: 'סופית', ar: 'نهائياً / أخيراً', en: 'finitely / finally', pos: 'proof-connector', note: 'Or feminine "finite".' },
  'הנחה': { he: 'הנחה', ar: 'افتراض / فرضية', en: 'assumption / hypothesis', pos: 'noun', note: 'לפי ההנחה = by assumption.' },
};

const PREFIXES = ['שה', 'ול', 'וב', 'ומ', 'כש', 'מה', 'לה', 'ה', 'ו', 'ב', 'ל', 'מ', 'כ', 'ש'];

export function lookupHebrewToken(rawWord: string): {
  entry: LexiconEntry | null;
  strippedPrefix?: string;
  baseWord?: string;
} {
  const cleaned = rawWord.replace(/[.,;:!?()[\]"'׳״]/g, '').trim();
  if (!cleaned) return { entry: null };

  if (HEBREW_ARABIC_LEXICON[cleaned]) {
    return { entry: HEBREW_ARABIC_LEXICON[cleaned] };
  }

  for (const prefix of PREFIXES) {
    if (cleaned.startsWith(prefix) && cleaned.length > prefix.length + 1) {
      const stem = cleaned.slice(prefix.length);
      if (HEBREW_ARABIC_LEXICON[stem]) {
        return {
          entry: HEBREW_ARABIC_LEXICON[stem],
          strippedPrefix: prefix,
          baseWord: stem,
        };
      }
    }
  }

  return { entry: null };
}

export const PREFIX_ARABIC_MEANINGS: Record<string, string> = {
  'ה': 'الـ (التعريف)',
  'ו': 'و (العطف)',
  'ב': 'بـ / في',
  'ל': 'لـ / إلى',
  'מ': 'من',
  'כ': 'كـ / مثل',
  'ש': 'أنّ / الذي',
  'שה': 'أنّ الـ / الذي',
  'ול': 'و لـ',
  'וב': 'و بـ / وفي',
  'ומ': 'و من',
  'כש': 'عندما',
  'מה': 'من الـ',
  'לה': 'لـ الـ',
};
