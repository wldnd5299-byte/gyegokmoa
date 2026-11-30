import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import ArticleForm from '../ArticleForm';
export default async function NewWikiArticle(){const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect('/admin/login?next=wiki');const {data:admin}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();if(!admin)redirect('/admin/login?next=wiki');return <ArticleForm/>;}
