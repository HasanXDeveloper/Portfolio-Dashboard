import type {LucideIcon} from 'lucide-react';
import type {ReactNode} from 'react';

export function CardEmpty({icon: Icon, children}: {icon: LucideIcon; children: ReactNode}) {
  return (
    <div className="card-empty">
      <span className="card-empty-icon"><Icon size={20} strokeWidth={1.65} aria-hidden="true"/></span>
      <p>{children}</p>
    </div>
  );
}
