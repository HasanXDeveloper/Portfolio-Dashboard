import {DEFAULT_WEATHER_LOCATION} from './weather';
import type { Content, Widget } from './schema';
export const registry: Record<Widget['type'],{ru:string;en:string;description:string;sizes:Widget['size'][];schemaVersion:1}> = {
 profile:{ru:'Профиль',en:'Profile',description:'Имя, роль и немного о вас',sizes:['S','M','L'],schemaVersion:1},
 projects:{ru:'Проекты',en:'Projects',description:'Избранные работы и их истории',sizes:['S','M','L'],schemaVersion:1},
 stack:{ru:'Технологии',en:'Tech stack',description:'Инструменты, с которыми вы работаете',sizes:['S','M','L'],schemaVersion:1},
 github:{ru:'GitHub',en:'GitHub',description:'Публичные репозитории и статистика',sizes:['S','M','L'],schemaVersion:1},
 working:{ru:'Сейчас в работе',en:'Working on',description:'Текущий фокус и обновления',sizes:['S','M','L'],schemaVersion:1},
 experience:{ru:'Опыт',en:'Experience',description:'Работа, образование и достижения',sizes:['S','M','L'],schemaVersion:1},
 contact:{ru:'Контакты',en:'Contact',description:'Способы связаться с вами',sizes:['S','M','L'],schemaVersion:1},
 calendar:{ru:'Календарь',en:'Calendar',description:'Месяц с отметкой текущего дня',sizes:['S','M','L'],schemaVersion:1},
 spotify:{ru:'Spotify',en:'Spotify',description:'Случайный трек из подборки',sizes:['S','M','L'],schemaVersion:1},
 shortcuts:{ru:'Быстрые ссылки',en:'Quick links',description:'Переходы к видимым разделам портфолио',sizes:['S','M','L'],schemaVersion:1},
 weather:{ru:'Погода',en:'Weather',description:'Погода и прогноз для выбранного города',sizes:['S','M','L'],schemaVersion:1},
 clock:{ru:'Местное время',en:'Local time',description:'Время в выбранном часовом поясе',sizes:['S','M'],schemaVersion:1},
 status:{ru:'Статус сервисов',en:'Service status',description:'Только публичные названия и статусы',sizes:['S','M','L'],schemaVersion:1},
 music:{ru:'На повторе',en:'On repeat',description:'Музыка, которой хочется поделиться',sizes:['S','M'],schemaVersion:1},
 custom:{ru:'Заметка',en:'Note',description:'Текст, изображение и ссылка',sizes:['S','M','L'],schemaVersion:1},
};
export function createWidget(type:Widget['type'],id:string=type):Widget{return {id,type,schemaVersion:1,title:'',visible:true,size:type==='profile'?'L':'M',text:'',url:'',image:'',imageAlt:'',items:[],timezone:'Etc/UTC',hour12:false,weather:{...DEFAULT_WEATHER_LOCATION}};}
export function emptyContent():Content{return {schemaVersion:1,profile:{name:'',role:'',bio:'',avatar:'',avatarAlt:'',location:'',availability:'',email:'',showEmail:false,links:[]},projects:[],widgets:['profile','projects','stack','github','clock','contact','calendar','spotify','shortcuts'].map(t=>createWidget(t==='clock'?'weather':t as Widget['type'],t)),layouts:{lg:[{i:'profile',x:0,y:0,w:5,h:5},{i:'projects',x:5,y:0,w:7,h:5},{i:'stack',x:0,y:5,w:4,h:3},{i:'github',x:4,y:5,w:5,h:3},{i:'clock',x:9,y:5,w:3,h:3},{i:'contact',x:0,y:8,w:12,h:2},{i:'calendar',x:0,y:10,w:3,h:3},{i:'spotify',x:3,y:10,w:6,h:3},{i:'shortcuts',x:9,y:10,w:3,h:3}],md:[{i:'profile',x:0,y:0,w:3,h:5},{i:'projects',x:3,y:0,w:3,h:5},{i:'stack',x:0,y:5,w:3,h:3},{i:'github',x:3,y:5,w:3,h:3},{i:'clock',x:0,y:8,w:2,h:3},{i:'contact',x:2,y:8,w:4,h:3},{i:'calendar',x:0,y:11,w:3,h:3},{i:'spotify',x:0,y:14,w:6,h:3},{i:'shortcuts',x:0,y:17,w:6,h:3}],sm:[{i:'profile',x:0,y:0,w:2,h:6},{i:'projects',x:0,y:6,w:2,h:5},{i:'stack',x:0,y:11,w:2,h:4},{i:'github',x:0,y:15,w:2,h:4},{i:'clock',x:0,y:19,w:2,h:3},{i:'contact',x:0,y:22,w:2,h:3},{i:'calendar',x:0,y:25,w:2,h:3},{i:'spotify',x:0,y:28,w:2,h:3},{i:'shortcuts',x:0,y:31,w:2,h:3}]},settings:{background:{style:'veil',intensity:.7,speed:.18,interactive:true},language:'ru',title:'Портфолио',description:'Проекты, технологии и контакты разработчика.',accent:'mint',glass:'medium',density:'comfortable',motion:true,githubUsername:''}};}

/** Public shell before the owner publishes their first snapshot. */
export function launchContent(): Content {
 const content = emptyContent();
 const types = new Set<Widget['type']>(['profile','projects','weather','calendar','spotify']);
 content.widgets = content.widgets.filter(widget => types.has(widget.type));
 const ids = new Set(content.widgets.map(widget => widget.id));
 for (const bp of ['lg','md','sm'] as const) {
  content.layouts[bp] = content.layouts[bp].filter(item => ids.has(item.i));
 }
 return content;
}
