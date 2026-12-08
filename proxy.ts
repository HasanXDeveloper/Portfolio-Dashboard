import {NextRequest,NextResponse} from 'next/server';
export function proxy(request:NextRequest){
 const nonce=Buffer.from(crypto.randomUUID()).toString('base64');
 const dev=process.env.NODE_ENV==='development';
 // Inline styles are required by the grid and Motion; executable code uses per-request nonces.
 const csp=`default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev?" 'unsafe-eval'":''}; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https://image-cdn-fa.spotifycdn.com; font-src 'self'; connect-src 'self'; object-src 'none'; frame-src https://open.spotify.com; base-uri 'self'; form-action 'self'; frame-ancestors 'none'${dev?'':'; upgrade-insecure-requests'}`;
 const headers=new Headers(request.headers);headers.set('x-nonce',nonce);headers.set('x-site-language',['ru','en'].includes(request.nextUrl.searchParams.get('lang')||'')?request.nextUrl.searchParams.get('lang')!:'');headers.set('Content-Security-Policy',csp);
 const response=NextResponse.next({request:{headers}});response.headers.set('Content-Security-Policy',csp);return response;
}
export const config={matcher:['/((?!api|_next/static|_next/image|media/|icon.svg|favicon.ico|robots.txt|sitemap.xml).*)']};
