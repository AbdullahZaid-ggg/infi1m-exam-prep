export interface ClassicMistake {
  id: string;
  titleHe: string;
  titleEn: string;
  sourceRef: string;
  badArgumentHe: string;
  question: string;
  trapOptions: {
    id: string;
    label: string;
    isCorrect: boolean;
  }[];
  whyNonsenseHe: string;
  whyNonsenseAr: string;
  correctFixHe: string;
}

export const CLASSIC_MISTAKES: ClassicMistake[] = [
  {
    id: 'denom-split',
    titleHe: 'פירוק מכנה על פני חיבור',
    titleEn: 'Distributing a Denominator Over Addition',
    sourceRef: 'HW1 & Lecture 02',
    badArgumentHe: 'נניח כי $\\frac{1}{a + b} = \\frac{1}{a} + \\frac{1}{b}$, ולכן אם $a_n \\to \\infty$ אז $\\frac{1}{n + 1} = \\frac{1}{n} + 1$.',
    question: 'What is the fatal algebraic error in this step?',
    trapOptions: [
      { id: 'a', label: 'You cannot split a denominator over addition: $\\frac{1}{a+b} \\neq \\frac{1}{a} + \\frac{1}{b}$.', isCorrect: true },
      { id: 'b', label: 'It only works when $a, b > 0$.', isCorrect: false },
      { id: 'c', label: 'You forgot to take absolute values.', isCorrect: false },
    ],
    whyNonsenseHe: 'קשקוש בלבוש! חלוקה אינה דיסטריבוטיבית מימין: $\\frac{1}{1+1} = \\frac{1}{2} \\neq 1 + 1 = 2$.',
    whyNonsenseAr: 'خطأ جبري قاتل! لا يمكن توزيع المقام على الجمع: 1/(a+b) ≠ 1/a + 1/b.',
    correctFixHe: 'במקום לפרק מכנה, חוסמים את המכנה מלמטה: עבור $a, b > 0$, מתקיים $a + b > a \\implies \\frac{1}{a+b} < \\frac{1}{a}$.',
  },
  {
    id: 'reverse-logic',
    titleHe: 'הוכחה הפוכה (מהצ"ל אל הנתון)',
    titleEn: 'Reverse-Logic Error in Inequalities / Induction',
    sourceRef: 'HW1–HW2 · Lecture 02',
    badArgumentHe: 'צ"ל: $a^2 + b^2 \\ge 2ab$.\nהוכחה: $a^2 + b^2 \\ge 2ab \\implies a^2 - 2ab + b^2 \\ge 0 \\implies (a-b)^2 \\ge 0$, וזה תמיד נכון! מש"ל.',
    question: 'Why does Dr. Censor deduct full points for this "proof"?',
    trapOptions: [
      { id: 'a', label: 'It assumes what needs to be proved ($P \\implies \\text{True}$ proves nothing unless every arrow is $\\iff$ and written backwards!).', isCorrect: true },
      { id: 'b', label: 'Because $(a-b)^2$ can be negative for real numbers.', isCorrect: false },
      { id: 'c', label: 'Because we must use induction here.', isCorrect: false },
    ],
    whyNonsenseHe: 'קשקוש בלבוש! גם מהטענה השקרית $1 = -1$ אפשר להעלות בריבוע ולקבל $1 = 1$ (אמת)! גרירה לכיוון אחד מ-צ"ל אל אמת אינה מוכיחה כלום.',
    whyNonsenseAr: 'منطق معكوس! الانطلاق من المطلوب إثباته والوصول إلى حقيقة (P ⇒ صحيح) لا يثبت P؛ يجب أن تبدأ من حقيقة وتصل إلى المطلوب.',
    correctFixHe: 'מתחילים מהאמת הידועה: לכל $a,b \\in \\mathbb{R}$ מתקיים $(a-b)^2 \\ge 0$, פותחים סוגריים $a^2 - 2ab + b^2 \\ge 0$, ומעבירים אגף: $a^2 + b^2 \\ge 2ab$.',
  },
  {
    id: 'assume-limit-exists',
    titleHe: 'הנחת קיום הגבול לפני הוכחתו',
    titleEn: 'Assuming lim a_n Exists Before Proving Convergence',
    sourceRef: 'Lecture 13 · HW3–HW4',
    badArgumentHe: 'תהי $a_1 = 1$, $a_{n+1} = 2a_n + 1$. נסמן $L = \\lim_{n\\to\\infty} a_n$. אזי $L = 2L + 1 \\implies L = -1$.',
    question: 'What is wrong with solving $L = 2L + 1 \\implies L = -1$ here?',
    trapOptions: [
      { id: 'a', label: 'The sequence diverges to $+\\infty$! You assumed a finite limit $L$ exists before proving boundedness & monotonicity.', isCorrect: true },
      { id: 'b', label: 'The algebra $L = 2L+1 \\implies L=-1$ is wrong.', isCorrect: false },
      { id: 'c', label: 'You cannot take limits of recursive sequences.', isCorrect: false },
    ],
    whyNonsenseHe: 'קשקוש בלבוש! כל איברי הסדרה חיוביים ועולים ($1, 3, 7, 15, \\dots \\to \\infty$), אז איך הגבול יצא $-1$?! אסור להציב $L$ לפני שמוכיחים התכנסות (מונוטוניות + חסימות).',
    whyNonsenseAr: 'افتراض وجود النهاية قبل إثباتها! المتتالية هنا متزايدة نحو +∞، فكيف تخرج النهاية -1؟ لا يجوز استخدام L قبل إثبات التقارب.',
    correctFixHe: 'ראשית מוכיחים שהסדרה מתכנסת (למשל ע"י מונוטוניות + חסימות באינדוקציה), ורק אז מותר להשאיף את שני האגפים ל-$L$.',
  },
  {
    id: 'bounded-by-positive',
    titleHe: 'בלבול בין "חיובית" לבין "חסומה מלמטה ע"י מספר חיובי"',
    titleEn: 'Confusing a_n > 0 with Bounded Below by a Positive Number',
    sourceRef: 'Lecture 07–08',
    badArgumentHe: 'לכל $n$ מתקיים $a_n > 0$, ולכן $a_n$ אינה יכולה לשאוף לאפס (או $\\frac{1}{a_n}$ חסומה).',
    question: 'Which counterexample destroys this claim?',
    trapOptions: [
      { id: 'a', label: '$a_n = \\frac{1}{n} > 0$ for all $n$, yet $a_n \\to 0$ and $\\frac{1}{a_n} = n$ is unbounded!', isCorrect: true },
      { id: 'b', label: '$a_n = (-1)^n$.', isCorrect: false },
      { id: 'c', label: '$a_n = 2$.', isCorrect: false },
    ],
    whyNonsenseHe: 'טעות קלאסית! $a_n > 0$ אומר ש-$0$ הוא חסם מלרע, לא שיש מספר חיובי $c > 0$ כך ש-$a_n \\ge c$.',
    whyNonsenseAr: 'خطأ شائع! كون a_n > 0 لا يعني أن المتتالية مقيّدة من الأسفل بعدد موجب c > 0؛ مثلاً 1/n > 0 لكنها تؤول إلى 0.',
    correctFixHe: 'כדי להבטיח $\\frac{1}{a_n}$ חסומה, צריך $\\exists c > 0$ כך ש-$|a_n| \\ge c$ (חסומה מלמטה ע"י מספר חיובי).',
  },
  {
    id: 'unbounded-sum-arithmetic',
    titleHe: 'אריתמטיקה של גבולות על מספר מחוברים התלוי ב-$n$',
    titleEn: 'Applying Arithmetic of Limits to n Growing Terms',
    sourceRef: 'Lecture 07 & HW4',
    badArgumentHe: '$\\lim_{n\\to\\infty} \\left(\\frac{1}{n} + \\frac{1}{n} + \\dots + \\frac{1}{n}\\right) = \\lim \\frac{1}{n} + \\dots + \\lim \\frac{1}{n} = 0 + \\dots + 0 = 0$.',
    question: 'Why is this invalid when there are $n$ terms of $\\frac{1}{n}$?',
    trapOptions: [
      { id: 'a', label: 'Arithmetic of limits only applies to a FIXED finite number of sequences, not $n$ terms! Here the sum is $n \\cdot \\frac{1}{n} = 1 \\to 1$.', isCorrect: true },
      { id: 'b', label: 'Because $1/n$ does not converge.', isCorrect: false },
      { id: 'c', label: 'Because we must use Cesàro.', isCorrect: false },
    ],
    whyNonsenseHe: 'קשקוש בלבוש קלאסי! $\\underbrace{\\frac{1}{n} + \\dots + \\frac{1}{n}}_{n \\text{ פעמים}} = 1$, ולכן הגבול הוא $1$, לא $0$!',
    whyNonsenseAr: 'خطأ كلاسيكي! قوانين النهايات تنطبق على عدد ثابت من الحدود فقط، وليس على n حدّاً يتغير عددها مع n.',
    correctFixHe: 'כשמספר המחוברים תלוי ב-$n$, משתמשים בכלל הסנדוויץ\' (Squeeze) או בסכום סגור, לעולם לא באריתמטיקה ישירה.',
  },
  {
    id: 'geometric-seq-vs-mean',
    titleHe: 'בלבול בין סדרה הנדסית לממוצע הנדסי',
    titleEn: 'Confusing סדרה הנדסית with ממוצע הנדסי',
    sourceRef: 'HW2–HW3 · Hebrew Terminology Trap',
    badArgumentHe: 'נתון כי $b_n = \\sqrt{a_n a_{n+1}}$, ולכן $(b_n)$ היא סדרה הנדסית.',
    question: 'What is the Hebrew terminology distinction here?',
    trapOptions: [
      { id: 'a', label: '$\\sqrt{xy}$ is `ממוצע הנדסי` (geometric mean), whereas `סדרה הנדסית` is $a_n = a_1 q^{n-1}$!', isCorrect: true },
      { id: 'b', label: 'They are the exact same thing.', isCorrect: false },
      { id: 'c', label: 'Geometric mean uses $a_n + a_{n+1}$.', isCorrect: false },
    ],
    whyNonsenseHe: 'שימו לב לעברית: ממוצע הנדסי = $\\sqrt{xy}$, סדרה הנדסית = $a_1 q^{n-1}$.',
    whyNonsenseAr: 'انتبه للمصطلح العبري! ממוצע הנדסי = المتوسط الهندسي √(xy)، بينما סדרה הנדסית = متتالية هندسية a₁qⁿ⁻¹.',
    correctFixHe: 'בדקו היטב בשאלות אי-שוויונים (כמו AM-GM: ממוצע חשבוני $\\ge$ ממוצע הנדסי) ובשאלות סכום טור הנדסי.',
  },
];
