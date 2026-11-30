import {notFound,redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import ArticleForm from '../../ArticleForm';
import type {WikiArticle} from '@/lib/wiki-articles';
export default async function EditWikiArticle({params}:{params:Promise<{id:string}>}){const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect('/admin/login?next=wiki');const {data:admin}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();if(!admin)redirect('/admin/login?next=wiki');const {id}=await params;const {data,error}=await db.from('wiki_articles').select('*').eq('id',id).is('deleted_at',null).maybeSingle();if(error||!data)notFound();return <ArticleForm article={data as WikiArticle}/>;}
