import type {Metadata} from 'next';
import './admin.css';
import {MotionProvider} from '@/components/ui/MotionProvider';
import {ConfirmProvider} from '@/components/ui/ConfirmDialog';
export const metadata:Metadata={title:'Управление портфолио',robots:{index:false,follow:false}};
export default function AdminLayout({children}:{children:React.ReactNode}){return <MotionProvider><ConfirmProvider>{children}</ConfirmProvider></MotionProvider>;}
