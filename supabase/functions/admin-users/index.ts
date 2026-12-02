import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method tidak didukung.' }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // 1. Verifikasi JWT pemanggil
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: 'Header Authorization tidak ditemukan.' }, 401);
    }

    const token = authHeader.replace(/^Bearer\s+/i, '');
    const {
      data: { user: caller },
      error: authError,
    } = await adminClient.auth.getUser(token);

    if (authError || !caller) {
      return jsonResponse({ error: 'Sesi tidak valid atau sudah kedaluwarsa.' }, 401);
    }

    // 2. Pastikan pemanggil berstatus admin di tabel profiles
    const { data: callerProfile, error: roleError } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', caller.id)
      .single();

    if (roleError || callerProfile?.role !== 'admin') {
      return jsonResponse({ error: 'Akses ditolak. Hanya admin yang diizinkan.' }, 403);
    }

    const body = await req.json();
    const { action } = body;

    // 3. CREATE USER
    if (action === 'create') {
      const fullName = String(body.full_name ?? '').trim();
      const email = String(body.email ?? '').trim().toLowerCase();
      const password = String(body.password ?? '');
      const role = body.role === 'admin' ? 'admin' : 'user';

      if (!fullName || !email || password.length < 6) {
        return jsonResponse(
          { error: 'Nama lengkap, email valid, dan password minimal 6 karakter wajib diisi.' },
          400
        );
      }

      const { data: created, error: createError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });

      if (createError) {
        return jsonResponse({ error: createError.message }, 400);
      }

      const { data: profile, error: updateProfileError } = await adminClient
        .from('profiles')
        .update({ full_name: fullName, role })
        .eq('id', created.user.id)
        .select('id, full_name, email, role, created_at')
        .single();

      if (updateProfileError) {
        return jsonResponse({ error: updateProfileError.message }, 400);
      }

      return jsonResponse({ user: profile }, 201);
    }

    // 4. UPDATE USER
    if (action === 'update') {
      const targetId = String(body.id ?? '');
      const fullName = String(body.full_name ?? '').trim();
      const email = String(body.email ?? '').trim().toLowerCase();
      const password = String(body.password ?? '');
      const role = body.role === 'admin' ? 'admin' : 'user';

      if (!targetId || !fullName || !email) {
        return jsonResponse({ error: 'ID user, nama lengkap, dan email wajib diisi.' }, 400);
      }

      if (targetId === caller.id && role !== 'admin') {
        return jsonResponse({ error: 'Kamu tidak bisa menurunkan role akunmu sendiri.' }, 400);
      }

      if (password && password.length < 6) {
        return jsonResponse({ error: 'Password baru minimal 6 karakter.' }, 400);
      }

      const authUpdates: Record<string, unknown> = {
        email,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      };
      if (password) {
        authUpdates.password = password;
      }

      const { error: authUpdateError } = await adminClient.auth.admin.updateUserById(
        targetId,
        authUpdates
      );

      if (authUpdateError) {
        return jsonResponse({ error: authUpdateError.message }, 400);
      }

      const { data: profile, error: profileUpdateError } = await adminClient
        .from('profiles')
        .update({ full_name: fullName, email, role })
        .eq('id', targetId)
        .select('id, full_name, email, role, created_at')
        .single();

      if (profileUpdateError) {
        return jsonResponse({ error: profileUpdateError.message }, 400);
      }

      return jsonResponse({ user: profile });
    }

    // 5. DELETE USER
    if (action === 'delete') {
      const targetId = String(body.id ?? '');
      if (!targetId) {
        return jsonResponse({ error: 'ID user wajib diisi.' }, 400);
      }

      if (targetId === caller.id) {
        return jsonResponse({ error: 'Kamu tidak bisa menghapus akunmu sendiri.' }, 400);
      }

      const { error: deleteError } = await adminClient.auth.admin.deleteUser(targetId);
      if (deleteError) {
        return jsonResponse({ error: deleteError.message }, 400);
      }

      return jsonResponse({ deleted: true, id: targetId });
    }

    return jsonResponse({ error: 'Action tidak dikenali.' }, 400);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan pada server.';
    return jsonResponse({ error: message }, 500);
  }
});