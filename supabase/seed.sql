-- Seed Modules
INSERT INTO public.modules (id, title, description, category, file_url)
VALUES
  (
    '11111111-1111-1111-1111-111111111101',
    'Basic English Tenses',
    'Pengenalan Simple Present, Simple Past, dan Simple Future untuk komunikasi sehari-hari.',
    'Grammar',
    NULL
  ),
  (
    '11111111-1111-1111-1111-111111111102',
    'Excel Formulas for Beginners',
    'Panduan rumus dasar SUM, AVERAGE, IF, dan VLOOKUP untuk pengolahan data.',
    'Excel',
    NULL
  )
ON CONFLICT (id) DO NOTHING;

-- Seed Quizzes
INSERT INTO public.quizzes (id, module_id, title, description)
VALUES
  (
    '22222222-2222-2222-2222-222222222201',
    '11111111-1111-1111-1111-111111111101',
    'Latihan Simple Present & Past Tense',
    'Uji pemahaman penggunaan kata kerja dasar dalam konteks waktu.'
  ),
  (
    '22222222-2222-2222-2222-222222222202',
    '11111111-1111-1111-1111-111111111102',
    'Latihan Dasar Rumus Excel',
    'Soal pilihan ganda seputar fungsi logika dan agregasi di Excel.'
  )
ON CONFLICT (id) DO NOTHING;

-- Seed Questions
INSERT INTO public.questions (id, quiz_id, question_text, options, correct_option_index, explanation, order_index)
VALUES
  (
    '33333333-3333-3333-3333-333333333301',
    '22222222-2222-2222-2222-222222222201',
    'She ___ to campus every morning by train.',
    '["go", "goes", "went", "going"]'::jsonb,
    1,
    'Subjek orang ketiga tunggal (She) pada Simple Present Tense memerlukan akhiran -s/-es (goes).',
    1
  ),
  (
    '33333333-3333-3333-3333-333333333302',
    '22222222-2222-2222-2222-222222222201',
    'They ___ the project presentation yesterday.',
    '["finish", "finishes", "finished", "finishing"]'::jsonb,
    2,
    'Keterangan waktu "yesterday" menandakan Simple Past Tense, sehingga menggunakan verb 2 (finished).',
    2
  ),
  (
    '33333333-3333-3333-3333-333333333303',
    '22222222-2222-2222-2222-222222222202',
    'Rumus Excel yang digunakan untuk mencari nilai rata-rata dari rentang sel A1 sampai A10 adalah...',
    '["=SUM(A1:A10)", "=MEAN(A1:A10)", "=AVERAGE(A1:A10)", "=COUNT(A1:A10)"]'::jsonb,
    2,
    'Fungsi standar untuk menghitung nilai rata-rata di Excel adalah AVERAGE.',
    1
  )
ON CONFLICT (id) DO NOTHING;