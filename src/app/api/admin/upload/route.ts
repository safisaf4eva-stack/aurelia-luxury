import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { requireOwner } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  const auth = await requireOwner();
  if ('error' in auth) return auth.error;

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const mimeType = file.type || 'image/jpeg';
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const safeName = `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext || 'jpg'}`;

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.storage
        .from('product-images')
        .upload(safeName, buffer, { contentType: mimeType, upsert: false });
      if (!error) {
        const { data } = supabase.storage.from('product-images').getPublicUrl(safeName);
        return NextResponse.json({ url: data.publicUrl, storage: 'supabase' });
      }
      console.error('Supabase upload failed, falling back:', error.message);
    }

    if (!process.env.VERCEL) {
      const uploadDir = path.join(process.cwd(), 'public', 'images', 'uploads');
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      fs.writeFileSync(path.join(uploadDir, safeName), buffer);
      return NextResponse.json({ url: `/images/uploads/${safeName}`, storage: 'local' });
    }

    const dataUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;
    return NextResponse.json({ url: dataUrl, storage: 'inline' });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'Image upload failed.' }, { status: 500 });
  }
}
