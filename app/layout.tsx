import type {Metadata,Viewport} from 'next';
import './globals.css';
import {GlassFilter} from '@/components/ui/GlassSurface';
import {headers} from 'next/headers';
import {getPublished} from '@/lib/server/content';
export const dynamic='force-dynamic';
export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:'#000000'};
export const metadata:Metadata={metadataBase:new URL(process.env.APP_ORIGIN||'http://localhost:3000'),title:{default:'Портфолио',template:'%s · Портфолио'},description:'Проекты, технологии и контакты разработчика.',robots:{index:true,follow:true}};
export default async function RootLayout({children}:{children:React.ReactNode}){const requested=(await headers()).get('x-site-language');const locale=requested==='en'||requested==='ru'?requested:getPublished()?.content.settings.language||'ru';return <html lang={locale} data-scroll-behavior="smooth"><body><GlassFilter/>{children}</body></html>;}
