import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const users = [
  { email: 'admin@excelish.test', password: 'Password123!', full_name: 'Admin Excelish', role: 'admin' },
  { email: 'student@excelish.test', password: 'Password123!', full_name: 'Siswa Demo', role: 'user' },
];

async function seedUsers() {
  for (const u of users) {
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
      await supabase.from('profiles').update({ role: 'admin' }).eq('id', data.user.id);
    }

    if (u.role === 'user') {
      await supabase.from('tasks').insert([
        { user_id: data.user.id, title: 'Baca modul Basic English Tenses', status: 'in_progress' },
        { user_id: data.user.id, title: 'Kerjakan latihan rumus Excel', status: 'todo' },
      ]);
    }

    console.log(`Berhasil seed ${u.role}: ${u.email}`);
  }
}

seedUsers();