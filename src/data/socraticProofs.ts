export interface SocraticStep {
  id: string;
  coachPromptHe: string;
  coachPromptAr: string;
  question: string;
  expectedIdea: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  helperInputPlaceholder?: string;
  helperTargetHint?: string;
  progressiveHints: string[];
  formalStepHe: string;
}

export interface SocraticProof {
  id: string;
  titleHe: string;
  titleEn: string;
  lectureRef: string;
  theoremHe: string;
  censorTip: string;
  steps: SocraticStep[];
  fullFormalProofHe: string;
}

export const SOCRATIC_PROOFS: SocraticProof[] = [
  {
    id: 'reciprocal-limit',
    titleHe: 'גבול של מופיעה במכנה: $\\lim_{n\\to\\infty} \\frac{1}{a_n} = \\frac{1}{L}$',
    titleEn: 'Reciprocal Limit Theorem (L ≠ 0)',
    lectureRef: 'Lecture 07–08 · סיכום 2015',
    theoremHe: 'תהי $(a_n)$ סדרה מתכנסת לגבול $L \\neq 0$, כך שלכל $n \\in \\mathbb{N}$ מתקיים $a_n \\neq 0$. אזי $\\lim_{n\\to\\infty} \\frac{1}{a_n} = \\frac{1}{L}$.',
    censorTip: 'ד"ר צנזור: "לפני שמחלקים ב-$|a_n|$, חייבים להרחיק את $a_n$ מאפס! סדרה ששואפת ל-$L \\neq 0$ חסומה מלמטה בערכה המוחלט ע"י מספר חיובי החל ממקום מסוים."',
    steps: [
      {
        id: 'step-1',
        coachPromptHe: 'ראשית, למה אנחנו חייבים את התנאי $L \\neq 0$ ולמה בוחרים $\\varepsilon_1 = \\frac{|L|}{2}$?',
        coachPromptAr: 'أولاً، لماذا نحتاج الشرط L ≠ 0 ولماذا نختار ε₁ = |L|/2؟',
        question: 'Why do we split $L = 0$ vs. $L \\neq 0$ and bound $|a_n|$ away from $0$ first?',
        expectedIdea: 'Because in |1/a_n - 1/L| = |L - a_n| / (|a_n||L|), if |a_n| can get arbitrarily close to 0, the denominator blows up the fraction.',
        options: [
          {
            id: 'a',
            label: 'Because if $|a_n|$ gets arbitrarily close to $0$, $\\frac{1}{|a_n|}$ is unbounded and we cannot bound $\\frac{|L - a_n|}{|a_n||L|} < \\varepsilon$.',
            isCorrect: true,
            feedback: 'בדיוק! We need a positive constant lower bound $|a_n| > \\frac{|L|}{2} > 0$ for all $n > N_1$ so we can replace $\\frac{1}{|a_n|}$ by $\\frac{2}{|L|}$.',
          },
          {
            id: 'b',
            label: 'Because $a_n$ might be negative for all $n$.',
            isCorrect: false,
            feedback: 'Not quite — $a_n$ can be negative (e.g. $L = -3$), and $|a_n| > |L|/2$ still works!',
          },
          {
            id: 'c',
            label: 'Because we want $a_n = L$ for all $n > N_1$.',
            isCorrect: false,
            feedback: 'Careful! A convergent sequence does NOT have to equal $L$ after $N_1$.',
          },
        ],
        progressiveHints: [
          'Write out $\\left|\\frac{1}{a_n} - \\frac{1}{L}\\right| = \\frac{|L - a_n|}{|a_n| \\cdot |L|}$. What is dangerous in the denominator?',
          'Use $\\varepsilon_1 = \\frac{|L|}{2} > 0$ in the definition of $a_n \\to L$, plus the reverse triangle inequality $|a_n| \\ge |L| - |a_n - L|$.',
        ],
        formalStepHe: 'כיוון ש-$a_n \\to L \\neq 0$, עבור $\\varepsilon_1 = \\frac{|L|}{2} > 0$ קיים $N_1 \\in \\mathbb{N}$ כך שלכל $n > N_1$ מתקיים $|a_n - L| < \\frac{|L|}{2}$. מאי-שוויון המשולש ההפוך נובע כי לכל $n > N_1$: $|a_n| \\ge |L| - |a_n - L| > |L| - \\frac{|L|}{2} = \\frac{|L|}{2}$.',
      },
      {
        id: 'step-2',
        coachPromptHe: 'כעת, נגדיר את הסדרה הזמנית או נבחר את $\\varepsilon_2$ עבור $N_2$. מה צריך להיות החסם על $|a_n - L|$?',
        coachPromptAr: 'الآن، ما هو القيد الذي نحتاجه على |a_n - L| لكي يكون الكسر كله أصغر من ε؟',
        question: 'Given $|a_n| > \\frac{|L|}{2}$ for $n > N_1$, what upper bound on $|a_n - L|$ guarantees $\\frac{|a_n - L|}{|a_n||L|} < \\varepsilon$?',
        expectedIdea: 'Choose ε₂ = (|L|² / 2) · ε, and set N = max{N₁, N₂}.',
        helperInputPlaceholder: 'נסמן ε₂ = ... (e.g. |L|^2 * ε / 2)',
        helperTargetHint: '(|L|^2 / 2) * ε',
        options: [
          {
            id: 'a',
            label: '$\\varepsilon_2 = \\frac{|L|^2}{2}\\varepsilon$ and $N = \\max\\{N_1, N_2\\}$',
            isCorrect: true,
            feedback: 'מצוין! Then $\\frac{|a_n - L|}{|a_n||L|} < \\frac{(|L|^2 / 2)\\varepsilon}{(|L|/2)|L|} = \\varepsilon$.',
          },
          {
            id: 'b',
            label: '$\\varepsilon_2 = \\frac{\\varepsilon}{|L|}$ and $N = N_1 + N_2$',
            isCorrect: false,
            feedback: 'Wait: you still have $\\frac{1}{|a_n|} < \\frac{2}{|L|}$ in the denominator, so one $|L|/2$ factor is missing!',
          },
        ],
        progressiveHints: [
          'Substitute $|a_n| > \\frac{|L|}{2}$ into the denominator: $\\frac{|a_n - L|}{|a_n||L|} < \\frac{2}{|L|^2} |a_n - L|$.',
          'Set $\\frac{2}{|L|^2} |a_n - L| < \\varepsilon$, so $|a_n - L| < \\frac{|L|^2}{2}\\varepsilon$.',
        ],
        formalStepHe: 'יהי $\\varepsilon > 0$. נגדיר $\\varepsilon_2 = \\frac{|L|^2}{2}\\varepsilon > 0$. מהגדרת הגבול קיים $N_2 \\in \\mathbb{N}$ כך שלכל $n > N_2$ מתקיים $|a_n - L| < \\frac{|L|^2}{2}\\varepsilon$. נבחר $N = \\max\\{N_1, N_2\\}$. אזי לכל $n > N$ מתקיים:\n$$\\left|\\frac{1}{a_n} - \\frac{1}{L}\\right| = \\frac{|L - a_n|}{|a_n|\\cdot|L|} < \\frac{\\frac{|L|^2}{2}\\varepsilon}{\\frac{|L|}{2}\\cdot|L|} = \\varepsilon$$',
      },
    ],
    fullFormalProofHe:
      'ראשית, כיוון ש-$a_n \\to L \\neq 0$, עבור $\\varepsilon_1 = \\frac{|L|}{2} > 0$ קיים $N_1 \\in \\mathbb{N}$ כך שלכל $n > N_1$ מתקיים $|a_n - L| < \\frac{|L|}{2}$, ומכאן $|a_n| > \\frac{|L|}{2}$.\nכעת יהי $\\varepsilon > 0$. נסמן $\\varepsilon_2 = \\frac{|L|^2}{2}\\varepsilon > 0$. קיים $N_2 \\in \\mathbb{N}$ כך שלכל $n > N_2$ מתקיים $|a_n - L| < \\varepsilon_2$.\nנגדיר $N = \\max\\{N_1, N_2\\}$. לכל $n > N$ מתקיים:\n$$\\left|\\frac{1}{a_n} - \\frac{1}{L}\\right| = \\frac{|L - a_n|}{|a_n||L|} < \\frac{\\frac{|L|^2}{2}\\varepsilon}{\\frac{|L|}{2}|L|} = \\varepsilon$$\nלכן $\\lim_{n\\to\\infty}\\frac{1}{a_n} = \\frac{1}{L}$. מש"ל.',
  },
  {
    id: 'product-limit',
    titleHe: 'גבול המכפלה: $\\lim_{n\\to\\infty} (a_n b_n) = L \\cdot M$',
    titleEn: 'Product of Convergent Sequences',
    lectureRef: 'Lecture 07 · סיכום 2015',
    theoremHe: 'אם $\\lim_{n\\to\\infty} a_n = L$ ו-$\\lim_{n\\to\\infty} b_n = M$, אזי $\\lim_{n\\to\\infty} (a_n b_n) = L \\cdot M$.',
    censorTip: 'ד"ר צנזור: "הטריק הקלאסי של הוספה והחסרה ($\\pm a_n M$) חייב להישען על משפט קודם: סדרה מתכנסת היא חסומה!"',
    steps: [
      {
        id: 'prod-1',
        coachPromptHe: 'איך מפרקים את $|a_n b_n - L M|$ בעזרת איבר ביניים?',
        coachPromptAr: 'كيف نفكك |a_n b_n - LM| بإضافة وطرح حد وسيط؟',
        question: 'Which add-and-subtract term splits $|a_n b_n - LM|$ cleanly into $|a_n - L|$ and $|b_n - M|$?',
        expectedIdea: 'Add and subtract a_n M (or L b_n), then apply the Triangle Inequality.',
        options: [
          {
            id: 'a',
            label: 'Add and subtract $a_n M$: $|a_n b_n - a_n M + a_n M - L M| \\le |a_n||b_n - M| + |M||a_n - L|$',
            isCorrect: true,
            feedback: 'בדיוק! Notice we now have $|a_n|$ multiplying $|b_n - M|$ and $|M|$ multiplying $|a_n - L|$.',
          },
          {
            id: 'b',
            label: 'Factor directly into $|a_n - L| \\cdot |b_n - M|$.',
            isCorrect: false,
            feedback: 'קשקוש בלבוש! $|a_n b_n - LM| \\neq |a_n - L||b_n - M|$ (test with $a_n=2, L=1, b_n=3, M=1$).',
          },
        ],
        progressiveHints: [
          'Insert $-a_n M + a_n M$ inside $|a_n b_n - LM|$.',
          'Factor $a_n$ from the first two terms and $M$ from the last two terms.',
        ],
        formalStepHe: 'לכל $n \\in \\mathbb{N}$ מתקיים מאי-שוויון המשולש:\n$$|a_n b_n - LM| = |a_n b_n - a_n M + a_n M - LM| \\le |a_n|\\cdot|b_n - M| + |M|\\cdot|a_n - L|$$',
      },
      {
        id: 'prod-2',
        coachPromptHe: 'למה אסור לחלק ב-$|M|$ בלי להיזהר, ואיך חוסמים את $|a_n|$?',
        coachPromptAr: 'لماذا لا يجوز القسمة على |M| مباشرة، وكيف نقيّد |a_n|؟',
        question: 'How do we bound $|a_n|$ and avoid dividing by $0$ when $M = 0$?',
        expectedIdea: 'Since a_n converges, it is bounded: ∃K>0 ∀n |a_n| ≤ K. Use |M|+1 instead of |M| in the denominator!',
        helperInputPlaceholder: 'נסמן K > 0 כך ש- |a_n| ≤ K, ונבחר ε₁ = ...',
        helperTargetHint: 'ε / (2(|M| + 1))',
        options: [
          {
            id: 'a',
            label: 'Since $a_n$ converges, $\\exists K > 0$ with $|a_n| \\le K$. Use $\\frac{\\varepsilon}{2(|M|+1)}$ for $a_n$ and $\\frac{\\varepsilon}{2K}$ for $b_n$.',
            isCorrect: true,
            feedback: 'מושלם! Adding $+1$ to $|M|$ avoids any case split for $M = 0$!',
          },
          {
            id: 'b',
            label: 'Divide by $|M|$ directly; if $M=0$ ignore the second term.',
            isCorrect: false,
            feedback: 'Using $|M|+1$ is cleaner and avoids division by zero!',
          },
        ],
        progressiveHints: [
          'Every convergent sequence is bounded: $\\exists K > 0$ such that $\\forall n, |a_n| \\le K$.',
          'To avoid $M = 0$ in the denominator, bound $|M| < |M| + 1$.',
        ],
        formalStepHe: 'כיוון ש-$(a_n)$ מתכנסת, היא חסומה, ולכן קיים $K > 0$ כך שלכל $n$ מתקיים $|a_n| \\le K$.\nיהי $\\varepsilon > 0$. קיימים $N_1, N_2$ כך שלכל $n > N_1$: $|a_n - L| < \\frac{\\varepsilon}{2(|M|+1)}$, ולכל $n > N_2$: $|b_n - M| < \\frac{\\varepsilon}{2K}$.\nלכל $n > \\max\\{N_1, N_2\\}$:\n$$|a_n b_n - LM| < K \\cdot \\frac{\\varepsilon}{2K} + |M| \\cdot \\frac{\\varepsilon}{2(|M|+1)} < \\frac{\\varepsilon}{2} + \\frac{\\varepsilon}{2} = \\varepsilon$$',
      },
    ],
    fullFormalProofHe:
      'כיוון ש-$(a_n)$ מתכנסת, היא חסומה, כלומר קיים $K > 0$ כך שלכל $n \\in \\mathbb{N}$ מתקיים $|a_n| \\le K$.\nיהי $\\varepsilon > 0$. מהתכנסות $a_n \\to L$ קיים $N_1$ כך שלכל $n > N_1$ מתקיים $|a_n - L| < \\frac{\\varepsilon}{2(|M|+1)}$.\nמהתכנסות $b_n \\to M$ קיים $N_2$ כך שלכל $n > N_2$ מתקיים $|b_n - M| < \\frac{\\varepsilon}{2K}$.\nנגדיר $N = \\max\\{N_1, N_2\\}$. אזי לכל $n > N$:\n$$|a_n b_n - LM| \\le |a_n||b_n - M| + |M||a_n - L| < K\\frac{\\varepsilon}{2K} + |M|\\frac{\\varepsilon}{2(|M|+1)} < \\frac{\\varepsilon}{2} + \\frac{\\varepsilon}{2} = \\varepsilon$$\nמש"ל.',
  },
  {
    id: 'cesaro-mean',
    titleHe: 'משפט הממוצעים של צזארו (HW4): $\\lim_{n\\to\\infty} \\frac{a_1+\\dots+a_n}{n} = L$',
    titleEn: "Cesàro Mean Limit Theorem (HW4)",
    lectureRef: 'HW4 Sol · Lecture 09–10',
    theoremHe: 'תהי $(a_n)$ סדרה המתכנסת ל-$L \\in \\mathbb{R}$. נגדיר $c_n = \\frac{a_1 + a_2 + \\dots + a_n}{n}$. הוכיחו כי $\\lim_{n\\to\\infty} c_n = L$.',
    censorTip: 'טריק ה-HW4 הקלאסי: מפצלים את הסכום ב-$N_0$! הזנב ($k > N_0$) קטן מ-$\\frac{\\varepsilon}{2}$ והראש ($1 \\dots N_0$) קבוע ולכן שואף ל-0 כשמחלקים ב-$n$.',
    steps: [
      {
        id: 'ces-1',
        coachPromptHe: 'איך מציגים את $c_n - L$ כסכום של הפרשים $(a_k - L)$?',
        coachPromptAr: 'كيف نكتب c_n - L كمجموع الفروق (a_k - L)؟',
        question: 'Rewrite $c_n - L$ as a single average of $(a_k - L)$:',
        expectedIdea: 'Since L = (n·L)/n, c_n - L = (1/n) Σ_{k=1}^n (a_k - L).',
        options: [
          {
            id: 'a',
            label: '$|c_n - L| = \\left|\\frac{1}{n}\\sum_{k=1}^n (a_k - L)\\right| \\le \\frac{1}{n}\\sum_{k=1}^{N_0} |a_k - L| + \\frac{1}{n}\\sum_{k=N_0+1}^n |a_k - L|$',
            isCorrect: true,
            feedback: 'בדיוק! Splitting at $N_0$ separates the finite "bad" head from the convergent tail.',
          },
          {
            id: 'b',
            label: 'Apply Arithmetic of Limits: $\\lim \\frac{a_1+\\dots+a_n}{n} = \\frac{L+\\dots+L}{n} = L$.',
            isCorrect: false,
            feedback: 'קשקוש בלבוש! You CANNOT apply Arithmetic of Limits to a sum whose number of terms $n$ grows to $\\infty$!',
          },
        ],
        progressiveHints: [
          'Write $L = \\frac{\\overbrace{L + \\dots + L}^{n \\text{ times}}}{n}$.',
          'Choose $N_0$ from $a_n \\to L$ with $\\frac{\\varepsilon}{2}$.',
        ],
        formalStepHe: 'יהי $\\varepsilon > 0$. כיוון ש-$a_n \\to L$, קיים $N_0 \\in \\mathbb{N}$ כך שלכל $k > N_0$ מתקיים $|a_k - L| < \\frac{\\varepsilon}{2}$.\nלכל $n > N_0$ מתקיים:\n$$|c_n - L| \\le \\frac{1}{n}\\sum_{k=1}^{N_0}|a_k - L| + \\frac{1}{n}\\sum_{k=N_0+1}^n |a_k - L|$$',
      },
      {
        id: 'ces-2',
        coachPromptHe: 'נסמן $S = \\sum_{k=1}^{N_0} |a_k - L|$. איך בוחרים $N > N_0$ כך שגם החלק הראשון וגם הזנב יהיו קטנים מ-$\\frac{\\varepsilon}{2}$?',
        coachPromptAr: 'نرمز S = Σ |a_k - L|. كيف نختار N > N₀؟',
        question: 'How do we bound both parts by $\\frac{\\varepsilon}{2}$?',
        expectedIdea: 'The tail has (n - N₀) terms each < ε/2, so (n - N₀)/n · ε/2 < ε/2. For the head S/n < ε/2, choose N₁ > 2S/ε and N = max{N₀, N₁}.',
        options: [
          {
            id: 'a',
            label: 'The tail is $< \\frac{n - N_0}{n}\\frac{\\varepsilon}{2} < \\frac{\\varepsilon}{2}$. Choose $N_1 > \\frac{2S}{\\varepsilon}$ and $N = \\max\\{N_0, N_1\\}$ so $\\frac{S}{n} < \\frac{\\varepsilon}{2}$.',
            isCorrect: true,
            feedback: 'מדויק! Total sum $< \\frac{\\varepsilon}{2} + \\frac{\\varepsilon}{2} = \\varepsilon$.',
          },
          {
            id: 'b',
            label: 'Choose $N = N_0$ because $S$ is finite.',
            isCorrect: false,
            feedback: 'For $n = N_0 + 1$, $\\frac{S}{N_0+1}$ might still be huge! You need $n$ large enough that $\\frac{S}{n} < \\frac{\\varepsilon}{2}$.',
          },
        ],
        progressiveHints: [
          'Note that $S = \\sum_{k=1}^{N_0} |a_k - L|$ is a fixed constant independent of $n$.',
          'We need $\\frac{S}{n} < \\frac{\\varepsilon}{2}$, i.e., $n > \\frac{2S}{\\varepsilon}$.',
        ],
        formalStepHe: 'נסמן $S = \\sum_{k=1}^{N_0}|a_k - L|$ (קבוע). נבחר $N = \\max\\left\\{N_0, \\left\\lceil\\frac{2S}{\\varepsilon}\\right\\rceil + 1\\right\\}$.\nלכל $n > N$ מתקיים $\\frac{S}{n} < \\frac{\\varepsilon}{2}$ וגם $\\frac{n-N_0}{n}\\frac{\\varepsilon}{2} < \\frac{\\varepsilon}{2}$, ולכן $|c_n - L| < \\varepsilon$.',
      },
    ],
    fullFormalProofHe:
      'יהי $\\varepsilon > 0$. כיוון ש-$a_n \\to L$, קיים $N_0 \\in \\mathbb{N}$ כך שלכל $k > N_0$ מתקיים $|a_k - L| < \\frac{\\varepsilon}{2}$.\nנסמן $S = \\sum_{k=1}^{N_0} |a_k - L|$. נבחר $N \\in \\mathbb{N}$ כך ש-$N > N_0$ וגם $N > \\frac{2S}{\\varepsilon}$.\nאזי לכל $n > N$ מתקיים:\n$$|c_n - L| = \\left|\\frac{1}{n}\\sum_{k=1}^n (a_k - L)\\right| \\le \\frac{S}{n} + \\frac{1}{n}\\sum_{k=N_0+1}^n |a_k - L| < \\frac{\\varepsilon}{2} + \\frac{n - N_0}{n}\\cdot\\frac{\\varepsilon}{2} < \\frac{\\varepsilon}{2} + \\frac{\\varepsilon}{2} = \\varepsilon$$\nמש"ל.',
  },
  {
    id: 'monotone-bounded',
    titleHe: 'סדרה מונוטונית עולה וחסומה מלעיל מתכנסת',
    titleEn: 'Monotone Convergence Theorem',
    lectureRef: 'Lecture 12–13 · סיכום 2015',
    theoremHe: 'תהי $(a_n)$ סדרה מונוטונית עולה ($a_{n+1} \\ge a_n$) וחסומה מלעיל. אזי $(a_n)$ מתכנסת וגבולה הוא $L = \\sup\\{a_n : n \\in \\mathbb{N}\\}$.',
    censorTip: 'אקסיומת השלמות בפעולה! ברגע שמוכיחים ש-$S = \\sup\\{a_n\\}$ קיים, משתמשים באפיון הסופרמום עם $S - \\varepsilon$.',
    steps: [
      {
        id: 'mono-1',
        coachPromptHe: 'למה מובטח שקיים $S = \\sup\\{a_n : n \\in \\mathbb{N}\\}$?',
        coachPromptAr: 'لماذا نضمن وجود S = sup{a_n}؟',
        question: 'Which two conditions are required to invoke the Completeness Axiom (`אקסיומת השלמות`) for $A = \\{a_n : n \\in \\mathbb{N}\\}$?',
        expectedIdea: 'A is non-empty (contains a_1) and bounded from above (given).',
        options: [
          {
            id: 'a',
            label: '$A \\neq \\emptyset$ (since $a_1 \\in A$) and $A$ is bounded from above (`חסומה מלעיל`).',
            isCorrect: true,
            feedback: 'בדיוק! Never forget to state $A \\neq \\emptyset$ when invoking `אקסיומת השלמות`!',
          },
          {
            id: 'b',
            label: '$A$ is infinite and monotone.',
            isCorrect: false,
            feedback: 'Careful! A constant sequence has $|A| = 1$ (finite), and Completeness Axiom only needs non-empty + bounded above.',
          },
        ],
        progressiveHints: [
          'What are the two hypotheses of `אקסיומת השלמות` in Lecture 04?',
        ],
        formalStepHe: 'נסמן $A = \\{a_n : n \\in \\mathbb{N}\\}$. הקבוצה $A$ לא ריקה (כי $a_1 \\in A$) וחסומה מלעיל (נתון). על פי אקסיומת השלמות, קיים לה סופרמום $S = \\sup A \\in \\mathbb{R}$.',
      },
      {
        id: 'mono-2',
        coachPromptHe: 'עכשיו יהי $\\varepsilon > 0$. איך מוצאים $N$ מתוך אפיון הסופרמום ומונוטוניות?',
        coachPromptAr: 'الآن ليكن ε > 0. كيف نجد N باستخدام خاصية السوبريموم والرتابة؟',
        question: 'How do we bridge from $\\exists N$ with $a_N > S - \\varepsilon$ to ALL $n > N$?',
        expectedIdea: 'By monotonicity: for all n > N, S - ε < a_N ≤ a_n ≤ S < S + ε.',
        options: [
          {
            id: 'a',
            label: 'Since $S - \\varepsilon < S$, $\\exists N$ with $S - \\varepsilon < a_N$. By monotonicity, $\\forall n > N$: $S - \\varepsilon < a_N \\le a_n \\le S < S + \\varepsilon$.',
            isCorrect: true,
            feedback: 'מש"ל! That gives $|a_n - S| < \\varepsilon$ for all $n > N$.',
          },
          {
            id: 'b',
            label: 'Since $S$ is the supremum, $a_n = S$ for all $n > N$.',
            isCorrect: false,
            feedback: 'קשקוש בלבוש! A supremum does not have to be attained (e.g., $a_n = 1 - 1/n$).',
          },
        ],
        progressiveHints: [
          '$S - \\varepsilon$ is NOT an upper bound of $A$, so some $a_N \\in A$ exceeds $S - \\varepsilon$.',
          'For $n > N$, use $a_N \\le a_n$ (increasing) and $a_n \\le S$ (upper bound).',
        ],
        formalStepHe: 'יהי $\\varepsilon > 0$. כיוון ש-$S - \\varepsilon < S = \\sup A$, $S - \\varepsilon$ אינו חסם מלעיל של $A$, ולכן קיים $N \\in \\mathbb{N}$ כך ש-$a_N > S - \\varepsilon$.\nלכל $n > N$ מתקיים ממונוטוניות הסדרה ומכך ש-$S$ חסם מלעיל:\n$$S - \\varepsilon < a_N \\le a_n \\le S < S + \\varepsilon \\implies |a_n - S| < \\varepsilon$$',
      },
    ],
    fullFormalProofHe:
      'נסמן $A = \\{a_n : n \\in \\mathbb{N}\\}$. $A \\neq \\emptyset$ וחסומה מלעיל, ולכן לפי אקסיומת השלמות קיים $S = \\sup A$.\nיהי $\\varepsilon > 0$. מאפיון הסופרמום קיים $N \\in \\mathbb{N}$ כך ש-$S - \\varepsilon < a_N$.\nלכל $n > N$, כיוון שהסדרה עולה ו-$S$ חסם מלעיל שלה, מתקיים:\n$$S - \\varepsilon < a_N \\le a_n \\le S < S + \\varepsilon$$\nכלומר $|a_n - S| < \\varepsilon$, ולכן $\\lim_{n\\to\\infty} a_n = S$. מש"ל.',
  },
];
