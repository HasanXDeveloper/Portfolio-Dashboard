import {CalendarDays,Headphones,Zap,CloudSun,UserRound,Layers3,Code2,Github,ArrowUpRight,Clock3,Mail,BriefcaseBusiness,Radio,Music2,FileText,Activity,type LucideIcon} from 'lucide-react';
import type {Widget} from '@/lib/shared/schema';
export const widgetIcons:Record<Widget['type'],LucideIcon>={profile:UserRound,projects:Layers3,stack:Code2,github:Github,working:Activity,experience:BriefcaseBusiness,contact:Mail,clock:Clock3,weather:CloudSun,calendar:CalendarDays,spotify:Headphones,shortcuts:Zap,status:Radio,music:Music2,custom:FileText};
export {ArrowUpRight};
