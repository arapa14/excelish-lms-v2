import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const BUCKET = 'modules';
const MAX_PDF_SIZE = 10 * 1024 * 1024; // 10 MB

export function getModuleFileUrl(filePath) {
  if (!filePath) return null;
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

export function getModuleDownloadUrl(filePath, title = 'modul') {
  const url = getModuleFileUrl(filePath);
  if (!url) return null;
  const safeTitle = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}download=${encodeURIComponent(`${safeTitle || 'modul'}.pdf`)}`;
}

function sanitizeFileName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, '-')
    .replace(/-+/g, '-');
}

async function uploadPdf(file) {
  if (file.type !== 'application/pdf') {
    return { path: null, error: new Error('File harus berformat PDF.') };
  }
  if (file.size > MAX_PDF_SIZE) {
    return { path: null, error: new Error('Ukuran file PDF maksimal 10 MB.') };
  }

  const filePath = `${Date.now()}-${sanitizeFileName(file.name)}`;
  const { error } = await supabase.storage.from(BUCKET).upload(filePath, file, {
    contentType: 'application/pdf',
    upsert: false,
  });

  if (error) return { path: null, error };
  return { path: filePath, error: null };
}

async function removeStorageFile(filePath) {
  if (!filePath || filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return;
  }
  await supabase.storage.from(BUCKET).remove([filePath]);
}

export function useModules(userId) {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    supabase
      .from('modules')
      .select('id, title, description, category, file_url, created_by, created_at, updated_at')
      .order('created_at', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (cancelled) return;
        if (fetchError) {
          setError(fetchError.message);
        } else {
          setModules(data ?? []);
          setError('');
        }
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const addModule = async ({ title, description, category, file }) => {
    let uploadedPath = null;

    if (file) {
      const { path, error: uploadError } = await uploadPdf(file);
      if (uploadError) return { error: uploadError };
      uploadedPath = path;
    }

    const { data, error: insertError } = await supabase
      .from('modules')
      .insert({
        title: title.trim(),
        description: description?.trim() || null,
        category: category?.trim() || 'General',
        file_url: uploadedPath,
        created_by: userId ?? null,
      })
      .select('id, title, description, category, file_url, created_by, created_at, updated_at')
      .single();

    if (insertError) {
      if (uploadedPath) await removeStorageFile(uploadedPath);
      return { error: insertError };
    }

    setModules((prev) => [data, ...prev]);
    return { data, error: null };
  };

  const updateModule = async (existingModule, { title, description, category, file, removeFile }) => {
    let nextFilePath = existingModule.file_url;
    let newlyUploadedPath = null;

    if (file) {
      const { path, error: uploadError } = await uploadPdf(file);
      if (uploadError) return { error: uploadError };
      newlyUploadedPath = path;
      nextFilePath = path;
    } else if (removeFile) {
      nextFilePath = null;
    }

    const { data, error: updateError } = await supabase
      .from('modules')
      .update({
        title: title.trim(),
        description: description?.trim() || null,
        category: category?.trim() || 'General',
        file_url: nextFilePath,
      })
      .eq('id', existingModule.id)
      .select('id, title, description, category, file_url, created_by, created_at, updated_at')
      .single();

    if (updateError) {
      if (newlyUploadedPath) await removeStorageFile(newlyUploadedPath);
      return { error: updateError };
    }

    // Hapus file lama dari storage jika diganti atau sengaja dihapus
    if (existingModule.file_url && existingModule.file_url !== nextFilePath) {
      await removeStorageFile(existingModule.file_url);
    }

    setModules((prev) => prev.map((m) => (m.id === existingModule.id ? data : m)));
    return { data, error: null };
  };

  const deleteModule = async (moduleItem) => {
    const { error: deleteError } = await supabase
      .from('modules')
      .delete()
      .eq('id', moduleItem.id);

    if (deleteError) return { error: deleteError };

    if (moduleItem.file_url) {
      await removeStorageFile(moduleItem.file_url);
    }

    setModules((prev) => prev.filter((m) => m.id !== moduleItem.id));
    return { error: null };
  };

  return { modules, loading, error, addModule, updateModule, deleteModule };
}