import {EARLY_ACCESS,TOKEN_LABEL} from '../../../lib/fireworks-config';
import { getDb } from '../../../db';
import { launches } from '../../../db/schema';
import { eq, and, gt, or } from 'drizzle-orm';
import { validFirework } from '../../firework-presets';
import { getWalletSession, walletIdentity, sameSiteMutation } from '../../../lib/wallet-auth';
import {readWishes,setWishLike} from '../../../lib/wish-likes';
export async function GET(request:Request) {
  try {return await readWishes(request);}
  catch {
    return Response.json({error:'The shared sky is temporarily unavailable.'},{status:503});
  }
}
export async function POST(request:Request) {
  try {
    if(!sameSiteMutation(request))return Response.json({error:'Please send your wish from the FIREWORKS website.'},{status:403});
    const body = await request.json() as Record<string,unknown>;
    if(body.action==='like')return await setWishLike(request,body);
    const clean = (v:unknown,max:number) => typeof v==='string' ? v.trim().replace(/[\x00-\x1F\x7F]/g,'').slice(0,max) : '';
    const wish=clean(body.wish,72),color=clean(body.color,16),shape=clean(body.shape,16),client=clean(body.client,64);
    if(!wish || !validFirework(color,shape) || !/^[a-zA-Z0-9-]{12,64}$/.test(client)) return Response.json({error:'Please enter a wish and select a firework.'},{status:400});
    const db=getDb(), now=Date.now(),session=await getWalletSession(request);
    if(!session) return Response.json({error:'Connect your Solana wallet to launch a wish.'},{status:401});
    const recent=await db.select({id:launches.id}).from(launches).where(and(session?or(eq(launches.client,client),eq(launches.walletAddress,session.address)):eq(launches.client,client),gt(launches.createdAt,now-5000))).limit(1);
    if(recent.length) return Response.json({error:'Give the sky a moment before your next launch.'},{status:429});
    // The client can never grant itself a holder badge or unlock exclusive launches.
    const identity=await walletIdentity(session,true);
    const holder=identity.status==='holder'&&identity.balanceAtomic!==null&&identity.tokenDecimals!==null;
    if(!holder){
      if(identity?.status==='unavailable')return Response.json({error:'Holder verification is temporarily unavailable. Please try again.'},{status:503});
      return Response.json({error:identity?.status==='pending'?'Wishes unlock once the official $FIREWORKS token is announced.':'Only verified '+TOKEN_LABEL+' holders can launch wishes.'},{status:403});
    }
    const item={id:EARLY_ACCESS?'open'+crypto.randomUUID().slice(4):crypto.randomUUID(),walletAddress:session.address,balanceAtomic:identity.balanceAtomic,tokenDecimals:identity.tokenDecimals,wish,color,shape,createdAt:now,holder};
    await db.insert(launches).values({...item,client,name:session.address});
    return Response.json(item,{status:201});
  } catch {
    return Response.json({error:'Could not share your firework. Please try again.'},{status:503});
  }
}
