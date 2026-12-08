import {ArrowUpRight, CalendarDays, Folder, Github, Mail} from 'lucide-react';
import {registry} from '@/lib/shared/registry';
import type {Content, Locale, Widget} from '@/lib/shared/schema';

const sections = {projects: Folder, calendar: CalendarDays, github: Github, contact: Mail} as const;

export function Shortcuts({content, size, locale}: {content: Content; size: Widget['size']; locale: Locale}) {
  const links = Object.entries(sections).flatMap(([key, Icon]) => {
    const type = key as keyof typeof sections;
    const widget = content.widgets.find(item => item.visible && item.type === type);
    if (!widget) return [];
    return [{Icon, title: widget.title || registry[type][locale], href: type === 'contact' ? '#contact' : `#widget-${widget.id}`}];
  });

  if (!links.length) return <p className="empty-state">{locale === 'ru' ? 'Пока нет разделов' : 'No sections yet'}</p>;

  return (
    <nav className="shortcut-grid" aria-label={registry.shortcuts[locale]}>
      {links.map(({Icon, title, href}) => (
        <a key={href} href={href} className="shortcut-tile" data-no-drag>
          <Icon size={size === 'S' ? 14 : 16} strokeWidth={1.6} aria-hidden="true"/>
          <span>{title}</span>
          {size !== 'S' && <ArrowUpRight size={13} className="shortcut-arrow" aria-hidden="true"/>}
        </a>
      ))}
    </nav>
  );
}
