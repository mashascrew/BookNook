import { BookOpen, Menu, X } from 'lucide-react';

interface HeaderProps { activeTab: string; onTabChange: (tab: string) => void; }
const nav = [{ id: 'library', label: 'Моя библиотека' }, { id: 'notes', label: 'Заметки' }, { id: 'stats', label: 'Статистика' }];

export default function Header({ activeTab, onTabChange }: HeaderProps) {
  return <header className="topbar">
    <div className="brand"><span className="brand-mark"><BookOpen size={21} /></span><span>Book<span>Nook</span></span></div>
    <nav className="desktop-nav" aria-label="Основная навигация">
      {nav.map(item => <button key={item.id} className={activeTab === item.id ? 'nav-link active' : 'nav-link'} onClick={() => onTabChange(item.id)}>{item.label}</button>)}
    </nav>
    <div className="topbar-note"><span className="tiny-dot" /> Твоё книжное пространство</div>
  </header>;
}
