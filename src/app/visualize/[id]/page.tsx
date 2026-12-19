import { getAlgoNerveUrl } from '@/data/visualizers';
import { redirect } from 'next/navigation';

export default async function VisualizeLesson({params}:{params:Promise<{id:string}>}) {
  const {id} = await params;
  redirect(getAlgoNerveUrl(id));
}
