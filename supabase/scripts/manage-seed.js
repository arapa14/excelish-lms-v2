import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

const BUCKET = 'modules';
const LOCAL_MODULES_DIR = path.resolve(process.cwd(), 'supabase', 'modules');

const DEFAULT_PDFS = [
  {
    moduleId: '11111111-1111-1111-1111-111111111101',
    localFile: 'MODUL AJAR GRAMMAR EXCELISH.pdf',
    storagePath: 'default/modul-ajar-grammar-excelish.pdf',
  },
  {
    moduleId: '11111111-1111-1111-1111-111111111102',
    localFile: 'MODUL AJAR VOCABULARY EXCELISH part 1.pdf',
    storagePath: 'default/modul-ajar-vocabulary-excelish-part-1.pdf',
  },
  {
    moduleId: '11111111-1111-1111-1111-111111111103',
    localFile: 'MODUL AJAR VOCABULARY EXCELISH part 2.pdf',
    storagePath: 'default/modul-ajar-vocabulary-excelish-part-2.pdf',
  },
];

const DEMO_USERS = [
  {
    email: 'admin@excelish.com',
    password: '123123123',
    full_name: 'Admin Excelish',
    role: 'admin',
  },
  {
    email: 'student@excelish.com',
    password: '123123123',
    full_name: 'Siswa Demo',
    role: 'user',
  },
];

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

async function listAllStoragePaths(prefix = '') {
  const { data, error } = await supabase.storage.from(BUCKET).list(prefix, { limit: 1000 });
  if (error || !data) return [];

  const paths = [];
  for (const item of data) {
    const fullPath = prefix ? `${prefix}/${item.name}` : item.name;
    // Folder di Supabase Storage memiliki id === null
    if (item.id === null) {
      const nested = await listAllStoragePaths(fullPath);
      paths.push(...nested);
    } else {
      paths.push(fullPath);
    }
  }
  return paths;
}

async function cleanStorage() {
  const allPaths = await listAllStoragePaths();
  if (allPaths.length === 0) {
    console.log('Storage bucket "modules" sudah kosong.');
    return;
  }

  const { error } = await supabase.storage.from(BUCKET).remove(allPaths);
  if (error) {
    throw new Error(`Gagal membersihkan storage: ${error.message}`);
  }
  console.log(`Berhasil menghapus ${allPaths.length} file dari bucket "${BUCKET}".`);
}

async function cleanUsers() {
  const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) {
    throw new Error(`Gagal mengambil daftar user: ${error.message}`);
  }

  for (const user of data.users) {
    const { error: delError } = await supabase.auth.admin.deleteUser(user.id);
    if (delError) {
      console.error(`Gagal menghapus user ${user.email}:`, delError.message);
    } else {
      console.log(`Hapus user: ${user.email}`);
    }
  }
}

async function uploadDefaultPdfs() {
  for (const item of DEFAULT_PDFS) {
    const fullLocalPath = path.join(LOCAL_MODULES_DIR, item.localFile);
    const buffer = await fs.readFile(fullLocalPath);

    const { error } = await supabase.storage.from(BUCKET).upload(item.storagePath, buffer, {
      contentType: 'application/pdf',
      upsert: true,
    });

    if (error) {
      throw new Error(`Gagal upload ${item.localFile}: ${error.message}`);
    }
    console.log(`Upload PDF berhasil: ${item.storagePath}`);
  }
}

async function seedUsersAndTasks() {
  let adminId = null;

  for (const u of DEMO_USERS) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true,
      user_metadata: { full_name: u.full_name },
    });

    if (error) {
      console.log(`Skip ${u.email}:`, error.message);
      continue;
    }

    if (u.role === 'admin') {
      adminId = data.user.id;
      await supabase.from('profiles').update({ role: 'admin' }).eq('id', adminId);
    }

    if (u.role === 'user') {
      await supabase.from('tasks').insert([
        {
          user_id: data.user.id,
          title: 'Pelajari Modul Ajar Grammar Excelish (Tenses & Articles)',
          description: 'Fokus pada perbedaan Simple Present, Present Continuous, dan aturan bunyi a/an.',
          status: 'in_progress',
        },
        {
          user_id: data.user.id,
          title: 'Hafalkan Opposite Words & Conjunctions (Vocabulary Part 1)',
          description: 'Kerjakan Latihan Vocabulary Excelish Part 1 setelah selesai membaca.',
          status: 'todo',
        },
        {
          user_id: data.user.id,
          title: 'Rangkum Linking Words & Formal vs Informal (Vocabulary Part 2)',
          description: 'Catat 10 pasangan kata formal yang sering dipakai untuk writing.',
          status: 'todo',
        },
      ]);
    }

    console.log(`Berhasil seed ${u.role}: ${u.email}`);
  }

  // Kaitkan modul default dengan admin sebagai pembuat
  if (adminId) {
    const moduleIds = DEFAULT_PDFS.map((m) => m.moduleId);
    await supabase.from('modules').update({ created_by: adminId }).in('id', moduleIds);
  }
}

async function main() {
  const mode = process.argv[2];

  if (!process.env.VITE_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('VITE_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib ada di .env.local');
  }

  if (mode === 'clean') {
    await cleanStorage();
    await cleanUsers();
    return;
  }

  if (mode === 'seed') {
    await uploadDefaultPdfs();
    await seedUsersAndTasks();
    return;
  }

  console.log('Gunakan: node --env-file=.env.local supabase/scripts/manage-seed.js <clean|seed>');
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});