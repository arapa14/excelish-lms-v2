-- ==========================================
-- 1. SEED DEFAULT MODULES (3 PDF EXCELISH)
-- ==========================================
INSERT INTO public.modules (id, title, description, category, file_url)
VALUES
  (
    '11111111-1111-1111-1111-111111111101',
    'Modul Ajar Grammar Excelish',
    'Panduan lengkap Grammar 1–3 meliputi To Be, Tenses dasar, Articles, Countable/Uncountable Nouns, Degrees of Comparison, Relative Clause, Conditional Sentences, dan Phrasal Verb.',
    'Grammar',
    'default/modul-ajar-grammar-excelish.pdf'
  ),
  (
    '11111111-1111-1111-1111-111111111102',
    'Modul Ajar Vocabulary Excelish Part 1',
    'Pengayaan kosakata meliputi Opposite Words (lawan kata), Time Order Words, Conjunctions, Other Ways to Say untuk kata sifat dan kata kerja, serta Descriptive Words.',
    'Vocabulary',
    'default/modul-ajar-vocabulary-excelish-part-1.pdf'
  ),
  (
    '11111111-1111-1111-1111-111111111103',
    'Modul Ajar Vocabulary Excelish Part 2',
    'Kosakata tingkat lanjut mencakup Core Emotions, Intensity Scale, Nuanced Synonyms, Positive Character & Tone Adjectives, Linking Words for Writing, serta Formal vs Informal.',
    'Vocabulary',
    'default/modul-ajar-vocabulary-excelish-part-2.pdf'
  )
ON CONFLICT (id) DO NOTHING;

-- ==========================================
-- 2. SEED QUIZZES (1 PAKET PER MODUL)
-- ==========================================
INSERT INTO public.quizzes (id, module_id, title, description)
VALUES
  (
    '22222222-2222-2222-2222-222222222201',
    '11111111-1111-1111-1111-111111111101',
    'Latihan Grammar Excelish (Level 1–3)',
    'Uji pemahaman Tenses, Articles, Adverb, Countable/Uncountable Nouns, Relative Clause, dan Conditional Sentences.'
  ),
  (
    '22222222-2222-2222-2222-222222222202',
    '11111111-1111-1111-1111-111111111102',
    'Latihan Vocabulary Excelish Part 1',
    'Evaluasi penguasaan antonim, kata urutan waktu, konjungsi, kata alternatif, dan sinonim deskriptif.'
  ),
  (
    '22222222-2222-2222-2222-222222222203',
    '11111111-1111-1111-1111-111111111103',
    'Latihan Vocabulary Excelish Part 2',
    'Evaluasi penguasaan skala intensitas emosi, karakter positif, linking words untuk menulis, dan kosakata formal.'
  )
ON CONFLICT (id) DO NOTHING;

-- ==========================================
-- 3. SEED QUESTIONS (6 SOAL PER PAKET)
-- ==========================================

-- Paket 1: Grammar Excelish
INSERT INTO public.questions (id, quiz_id, question_text, options, correct_option_index, explanation, order_index)
VALUES
  (
    '33333333-3333-3333-3333-333333333101',
    '22222222-2222-2222-2222-222222222201',
    'He ___ a book right now.',
    '["read", "reads", "is reading", "was reading"]'::jsonb,
    2,
    'Keterangan waktu "right now" menunjukkan Present Continuous Tense dengan pola Subject + am/is/are + Verb-ing.',
    1
  ),
  (
    '33333333-3333-3333-3333-333333333102',
    '22222222-2222-2222-2222-222222222201',
    'Pilih penggunaan article (a/an) yang tepat berdasarkan bunyi awal katanya:',
    '["an university dan a hour", "a university dan an hour", "a university dan a hour", "an university dan an hour"]'::jsonb,
    1,
    'Pemilihan a/an ditentukan oleh bunyi awal: "university" berbunyi konsonan /juː/ (a university), sedangkan "hour" berbunyi vokal /aʊ/ (an hour).',
    2
  ),
  (
    '33333333-3333-3333-3333-333333333103',
    '22222222-2222-2222-2222-222222222201',
    'He speaks English ___.',
    '["careful", "carefully", "carefulness", "caring"]'::jsonb,
    1,
    'Kata yang menjelaskan kata kerja (speaks) adalah adverb, sehingga bentuk yang tepat adalah "carefully".',
    3
  ),
  (
    '33333333-3333-3333-3333-333333333104',
    '22222222-2222-2222-2222-222222222201',
    'She does not have ___ money, but she has ___ books.',
    '["many; much", "much; much", "many; many", "much; many"]'::jsonb,
    3,
    '"Much" digunakan untuk uncountable noun (money), sedangkan "many" digunakan untuk countable noun (books).',
    4
  ),
  (
    '33333333-3333-3333-3333-333333333105',
    '22222222-2222-2222-2222-222222222201',
    'The boy ___ lives next door is my friend.',
    '["which", "where", "who", "what"]'::jsonb,
    2,
    'Relative pronoun "who" digunakan untuk memberikan informasi tambahan tentang orang (the boy).',
    5
  ),
  (
    '33333333-3333-3333-3333-333333333106',
    '22222222-2222-2222-2222-222222222201',
    'If I had more time, I ___ learn another language.',
    '["will", "would", "can", "am"]'::jsonb,
    1,
    'Kalimat ini merupakan Second Conditional (situasi khayalan saat ini) dengan pola: If + Simple Past, would + Verb 1.',
    6
  ),

-- Paket 2: Vocabulary Excelish Part 1
  (
    '33333333-3333-3333-3333-333333333201',
    '22222222-2222-2222-2222-222222222202',
    'Lawan kata (opposite word) dari "rural" adalah...',
    '["village", "urban", "narrow", "modern"]'::jsonb,
    1,
    'Dalam daftar Opposite Words, pasangan lawan kata dari "rural" (pedesaan) adalah "urban" (perkotaan).',
    1
  ),
  (
    '33333333-3333-3333-3333-333333333202',
    '22222222-2222-2222-2222-222222222202',
    'Pasangan lawan kata yang tepat untuk "allow" dan "ancient" adalah...',
    '["forbid dan modern", "agree dan new", "free dan old", "forbid dan natural"]'::jsonb,
    0,
    'Lawan kata "allow" (mengizinkan) adalah "forbid" (melarang), dan lawan kata "ancient" (kuno) adalah "modern".',
    2
  ),
  (
    '33333333-3333-3333-3333-333333333203',
    '22222222-2222-2222-2222-222222222202',
    'Frasa urutan waktu "Prior to" dan "Formerly" termasuk dalam kategori...',
    '["First (pertama / awal)", "Next (selanjutnya)", "Before (sebelumnya)", "Last (terakhir)"]'::jsonb,
    2,
    '"Prior to", "Formerly", "Earlier", dan "Previously" termasuk kategori Time Order Words untuk Before (sebelumnya).',
    3
  ),
  (
    '33333333-3333-3333-3333-333333333204',
    '22222222-2222-2222-2222-222222222202',
    'You don''t need to go ___ you want to. (Kata hubung syarat yang berarti "kecuali jika")',
    '["provided", "unless", "therefore", "whereas"]'::jsonb,
    1,
    'Konjungsi syarat "unless" berarti "kecuali jika", sedangkan "provided" berarti "hanya jika".',
    4
  ),
  (
    '33333333-3333-3333-3333-333333333205',
    '22222222-2222-2222-2222-222222222202',
    'Manakah kata kerja alternatif (other way to say) yang tepat sebagai pengganti "walked"?',
    '["sprinted", "whispered", "strolled", "gazed"]'::jsonb,
    2,
    '"Strolled" merupakan alternatif pengganti "walked", sedangkan sprinted (ran), whispered (said), dan gazed (looked).',
    5
  ),
  (
    '33333333-3333-3333-3333-333333333206',
    '22222222-2222-2222-2222-222222222202',
    'Sinonim adverbia yang paling tepat untuk kata "accidentally" adalah...',
    '["inadvertently", "swiftly", "ordinarily", "sincerely"]'::jsonb,
    0,
    'Dalam daftar Descriptive Words (Adverbia), sinonim "accidentally" antara lain "inadvertently", "unintentionally", dan "by chance".',
    6
  ),

-- Paket 3: Vocabulary Excelish Part 2
  (
    '33333333-3333-3333-3333-333333333301',
    '22222222-2222-2222-2222-222222222203',
    'Pada skala intensitas emosi "Happy", kata yang berada pada tingkat Strong (sangat kuat) adalah...',
    '["content", "glad", "cheerful", "ecstatic"]'::jsonb,
    3,
    'Pada Intensity Scale emosi Happy, "content" dan "glad" adalah Weak, "cheerful" adalah Mild, sedangkan "ecstatic" adalah Strong.',
    1
  ),
  (
    '33333333-3333-3333-3333-333333333302',
    '22222222-2222-2222-2222-222222222203',
    'Manakah kata berikut yang merupakan variasi sinonim dari emosi "Tired (lelah)"?',
    '["furious", "fatigued", "baffled", "jubilant"]'::jsonb,
    1,
    '"Fatigued" adalah sinonim dari "Tired" (bersama exhausted, drained, worn out). Furious (angry), baffled (confused), jubilant (happy).',
    2
  ),
  (
    '33333333-3333-3333-3333-333333333303',
    '22222222-2222-2222-2222-222222222203',
    'Kata yang tepat untuk menggambarkan "Hurt - perasaan" (bukan luka fisik) adalah...',
    '["bruised", "injured", "offended", "sore"]'::jsonb,
    2,
    '"Offended", "distressed", dan "resentful" merujuk pada sakit perasaan, sedangkan bruised, injured, dan sore adalah sakit fisik.',
    3
  ),
  (
    '33333333-3333-3333-3333-333333333304',
    '22222222-2222-2222-2222-222222222203',
    'Manakah kata yang termasuk dalam Positive Character Adjectives?',
    '["resilient", "cynical", "apathetic", "pompous"]'::jsonb,
    0,
    '"Resilient" (tangguh/ulet) merupakan kata sifat karakter positif, sedangkan cynical, apathetic, dan pompous bernuansa negatif pada Attitude & Tone.',
    4
  ),
  (
    '33333333-3333-3333-3333-333333333305',
    '22222222-2222-2222-2222-222222222203',
    'Dalam Linking Words for Writing, kata "Furthermore" dan "Moreover" berfungsi untuk...',
    '["Contrast & Concession", "Adding Ideas", "Cause & Effect", "Concluding"]'::jsonb,
    1,
    '"Furthermore", "Moreover", "Additionally", dan "In addition" digunakan untuk fungsi Adding Ideas (menambah gagasan).',
    5
  ),
  (
    '33333333-3333-3333-3333-333333333306',
    '22222222-2222-2222-2222-222222222203',
    'Padanan kata Formal (Professional & Academic) untuk kata informal "put off" dan "buy" adalah...',
    '["tolerate dan obtain", "establish dan consume", "postpone dan purchase", "commence dan provide"]'::jsonb,
    2,
    'Dalam daftar Formal vs Informal, "put off" sepadan dengan "postpone/delay", dan "buy" sepadan dengan "purchase".',
    6
  )
ON CONFLICT (id) DO NOTHING;