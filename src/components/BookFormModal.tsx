import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Book, ReadingStatus } from '../types';

interface Props { open: boolean; initial?: Book | null; onClose: () => void; onSave: (book: Book) => void; }
const blank = (): Book => ({ id: crypto.randomUUID(), title: '', author: '', genre: '', year: '', status: 'Запланирована', annotation: '', summary: '', rating: 0, createdAt: new Date().toISOString().slice(0, 10), coverTone: ['plum','sage','blue','sand'][Math.floor(Math.random()*4)] });
export default function BookFormModal({ open, initial, onClose, onSave }: Props) {
  const [form, setForm] = useState<Book>(initial || blank());
  useEffect(() => { if (open) setForm(initial ? { ...initial } : blank()); }, [open, initial]);
  useEffect(() => { if (!open) return; const close = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, [open, onClose]);
  if (!open) return null;
  const update = (key: keyof Book, value: string | number) => setForm(prev => ({ ...prev, [key]: value }));
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><section className="modal-card form-modal" role="dialog" aria-modal="true" aria-labelledby="book-form-title">
    <div className="modal-head"><div><p className="eyebrow">ТВОЯ БИБЛИОТЕКА</p><h2 id="book-form-title">{initial ? 'Изменить книгу' : 'Добавить книгу'}</h2></div><button className="icon-btn" onClick={onClose} aria-label="Закрыть"><X/></button></div>
    <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="book-form">
      <div className="form-grid"><label>Название книги *<input required maxLength={120} value={form.title} onChange={e => update('title', e.target.value)} placeholder="Например, Маленькая жизнь" /></label><label>Автор *<input required maxLength={100} value={form.author} onChange={e => update('author', e.target.value)} placeholder="Имя автора" /></label><label>Жанр<input maxLength={60} value={form.genre} onChange={e => update('genre', e.target.value)} placeholder="Например, роман" /></label><label>Год издания<input inputMode="numeric" maxLength={4} value={form.year} onChange={e => update('year', e.target.value.replace(/\D/g, '').slice(0,4))} placeholder="2024" /></label><label className="full-field">Статус чтения<select value={form.status} onChange={e => update('status', e.target.value as ReadingStatus)}><option>Запланирована</option><option>Читаю</option><option>Прочитана</option></select></label>
      <label className="full-field">Аннотация<textarea rows={3} maxLength={2000} value={form.annotation} onChange={e => update('annotation', e.target.value)} placeholder="Краткое описание книги..." /></label><label className="full-field">Мой пересказ<textarea rows={4} maxLength={5000} value={form.summary} onChange={e => update('summary', e.target.value)} placeholder="Запиши своими словами, о чём эта книга..." /></label></div>
      <div className="modal-actions"><button type="button" className="button button-ghost" onClick={onClose}>Отмена</button><button className="button button-primary" type="submit">{initial ? 'Сохранить изменения' : 'Добавить в библиотеку'}</button></div>
    </form>
  </section></div>;
}
