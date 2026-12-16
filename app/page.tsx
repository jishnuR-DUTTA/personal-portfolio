import Portfolio from '../components/Portfolio';
import {db} from '../lib/db';
import {initial} from '../lib/data';
export const dynamic='force-dynamic';
export default async function Page(){const client=db();const result=client?await client.from('portfolio').select('content').eq('id',1).maybeSingle():null;return <Portfolio profile={result?.data?.content??initial}/>}
