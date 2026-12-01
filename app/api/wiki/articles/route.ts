import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const db = await createClient();
  const { data, error } = await db
    .from('wiki_articles')
    .select('id,slug,title,category,summary,keywords,lead,supplies,steps,caution,body,faqs,related,image_url,is_published')
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })
    .limit(500);

  if (error) {
    return NextResponse.json(
      { articles: [], error: '콘텐츠를 불러오지 못했습니다.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  return NextResponse.json(
    { articles: data ?? [] },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
