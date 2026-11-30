'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

async function adminClient() {
 const db = await createClient();
 const {data:{user}} = await db.auth.getUser();
 if (!user) redirect('/admin/login?next=wiki');
 const {data:admin,error} = await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
 if (error || !admin) throw new Error('관리자 권한이 없습니다.');
 return db;
}

export async function setWikiArticlesPublished(articleIds: string[], published: boolean) {
 const db = await adminClient();
 if (
  !Array.isArray(articleIds) ||
  articleIds.length === 0 ||
  articleIds.length > 100 ||
  articleIds.some(id => typeof id !== 'string' || !/^[a-z0-9-]{1,64}$/i.test(id)) ||
  typeof published !== 'boolean'
 ) {
  return { error: '선택한 글을 다시 확인해 주세요.' };
 }

 const ids = [...new Set(articleIds)];
 const { data, error } = await db
  .from('wiki_articles')
  .update({ is_published: published, updated_at: new Date().toISOString() })
  .in('id', ids)
  .is('deleted_at', null)
  .eq('is_published', !published)
  .select('slug');

 if (error) return { error: '공개 상태를 변경하지 못했습니다. 다시 시도해 주세요.' };

 const updated = data ?? [];
 revalidatePath('/admin/wiki');
 if (updated.length > 0) {
  revalidatePath('/wiki-preview');
  revalidatePath('/wiki');
  revalidatePath('/wiki/sitemap.xml');
  revalidatePath('/sitemap.xml');
  for (const { slug } of updated) revalidatePath(`/wiki/${encodeURIComponent(slug)}`);
 }
 return { changed: updated.length };
}

export async function moveWikiArticlesToTrash(articleIds: string[]) {
 const db = await adminClient();
 if (
  !Array.isArray(articleIds) ||
  articleIds.length === 0 ||
  articleIds.length > 100 ||
  articleIds.some(id => typeof id !== 'string' || !/^[a-z0-9-]{1,64}$/i.test(id))
 ) {
  return { error: '선택한 글을 다시 확인해 주세요.' };
 }

 const ids = [...new Set(articleIds)];
 const now = new Date().toISOString();
 // Match the current publication state in each update so its saved value is accurate.
 const results = await Promise.allSettled([true, false].map(async published => {
  const { data, error } = await db.from('wiki_articles')
   .update({ deleted_at: now, published_before_delete: published, is_published: false, updated_at: now })
   .in('id', ids)
   .is('deleted_at', null)
   .eq('is_published', published)
   .select('slug');
  if (error) throw error;
  return data ?? [];
 }));
 const moved = results.flatMap(result => result.status === 'fulfilled' ? result.value : []);
 const failed = results.some(result => result.status === 'rejected');

 revalidatePath('/admin/wiki');
 if (moved.length > 0 || failed) {
  revalidatePath('/wiki-preview');
  revalidatePath('/wiki');
  revalidatePath('/wiki/sitemap.xml');
  revalidatePath('/sitemap.xml');
  for (const { slug } of moved) revalidatePath(`/wiki/${encodeURIComponent(slug)}`);
 }
 return {
  changed: moved.length,
  error: failed ? '일부 글의 이동 결과를 확인하지 못했습니다. 목록을 확인한 뒤 다시 시도해 주세요.' : undefined,
 };
}

function lines(value:FormDataEntryValue|null) {return String(value??'').split('\n').map(x=>x.trim()).filter(Boolean);}
function pairs(value:FormDataEntryValue|null) {
 return lines(value).map(line=>{const i=line.indexOf('|');return i<0?[line,'']:[line.slice(0,i).trim(),line.slice(i+1).trim()];});
}
function safeUrl(value:string){if(!value)return '';if(/^\/(?!\/)[a-zA-Z0-9/_\-.]+$/.test(value))return value;try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.toString():''}catch{return ''}}
export async function saveWikiArticle(form:FormData){
 const db=await adminClient();
 const id=String(form.get('id')??'').trim();
 const slug=String(form.get('slug')??'').trim().toLowerCase();
 const title=String(form.get('title')??'').trim();
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||title.length<2) throw new Error('영문 슬러그와 제목을 확인해 주세요.');
 const data={slug,title,category:String(form.get('category')??'생활·살림').trim(),summary:String(form.get('summary')??'').trim(),keywords:String(form.get('keywords')??'').trim(),lead:String(form.get('lead')??'').trim(),supplies:lines(form.get('supplies')),steps:pairs(form.get('steps')).map(([title,description])=>({title,description})),body:String(form.get('body')??'').trim(),caution:String(form.get('caution')??'').trim(),faqs:pairs(form.get('faqs')).map(([question,answer])=>({question,answer})),related:lines(form.get('related')),sources:pairs(form.get('sources')).map(([label,url])=>({label,url:safeUrl(url)})).filter(x=>x.url),image_url:safeUrl(String(form.get('image_url')??''))||null,is_published:form.get('is_published')==='on',updated_at:new Date().toISOString()};
 const result=id?await db.from('wiki_articles').update(data).eq('id',id).is('deleted_at',null).select('id').single():await db.from('wiki_articles').insert(data).select('id').single();
 if(result.error)throw new Error(`저장 실패: ${result.error.message}`);
 revalidatePath('/wiki-preview');
 revalidatePath('/wiki');
 revalidatePath('/wiki/sitemap.xml');
 revalidatePath(`/wiki/${encodeURIComponent(slug)}`);
 revalidatePath('/admin/wiki');
 redirect(`/admin/wiki?saved=1`);
}
export async function deleteWikiArticle(form:FormData){
 const db=await adminClient();const id=String(form.get('id')??'').trim();
 if(!id)throw new Error('글 ID가 없습니다.');
 const {data:article,error:readError}=await db.from('wiki_articles').select('is_published,deleted_at').eq('id',id).single();
 if(readError||!article)throw new Error('삭제할 글을 찾지 못했습니다.');
 if(article.deleted_at)throw new Error('이미 휴지통에 있는 글입니다.');
 const {error}=await db.from('wiki_articles').update({deleted_at:new Date().toISOString(),published_before_delete:article.is_published,is_published:false,updated_at:new Date().toISOString()}).eq('id',id);
 if(error)throw new Error(`휴지통 이동 실패: ${error.message}`);
 revalidatePath('/wiki-preview');revalidatePath('/admin/wiki');redirect('/admin/wiki?trashed=1');
}
export async function restoreWikiArticle(form:FormData){
 const db=await adminClient();const id=String(form.get('id')??'').trim();
 if(!id)throw new Error('글 ID가 없습니다.');
 // 복원 직후에는 임시저장으로 유지하여 의도치 않은 공개를 방지합니다.
 const {error}=await db.from('wiki_articles').update({deleted_at:null,published_before_delete:false,is_published:false,updated_at:new Date().toISOString()}).eq('id',id).not('deleted_at','is',null);
 if(error)throw new Error(`복원 실패: ${error.message}`);
 revalidatePath('/admin/wiki');redirect('/admin/wiki?status=trash&restored=1');
}
export async function permanentlyDeleteWikiArticle(form:FormData){
 const db=await adminClient();const id=String(form.get('id')??'').trim();
 if(!id)throw new Error('글 ID가 없습니다.');
 const {error}=await db.from('wiki_articles').delete().eq('id',id).not('deleted_at','is',null);
 if(error)throw new Error(`영구 삭제 실패: ${error.message}`);
 revalidatePath('/admin/wiki');redirect('/admin/wiki?status=trash&purged=1');
}

/** 기존 글을 별도 임시저장 글로 복제합니다. 원본은 변경하지 않습니다. */
export async function duplicateWikiArticle(form:FormData){
 const db=await adminClient();
 const id=String(form.get('id')??'').trim();
 if(!id)throw new Error('복제할 글 ID가 없습니다.');
 const {data:source,error:readError}=await db.from('wiki_articles').select('*').eq('id',id).is('deleted_at',null).single();
 if(readError||!source)throw new Error('복제할 글을 찾지 못했습니다.');
 const suffix=crypto.randomUUID().slice(0,8);
 const {id:_id,created_at:_created,updated_at:_updated,deleted_at:_deleted,published_before_delete:_wasPublished,...copy}=source;
 const {data,error}=await db.from('wiki_articles').insert({...copy,slug:`${source.slug}-copy-${suffix}`,title:`${source.title} (복사본)`,is_published:false,updated_at:new Date().toISOString()}).select('id').single();
 if(error||!data)throw new Error(`글 복제 실패: ${error?.message??'새 글 ID를 확인할 수 없습니다.'}`);
 revalidatePath('/admin/wiki');
 redirect(`/admin/wiki/edit/${data.id}`);
}
