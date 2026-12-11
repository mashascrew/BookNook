import { BookOpen, MoreHorizontal, Star } from 'lucide-react';
import type { Book } from '../types';

interface Props { book: Book; onOpen: (book: Book) => void; }
export default function BookCard({ book, onOpen }: Props) {
  const initials = book.title.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return <article className="book-card" onClick={() => onOpen(book)} tabIndex={0} role="button" onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(book); } }} aria-label={`Открыть книгу ${book.title}`}>
    <div className={`book-cover cover-${book.coverTone || 'sand'}`}>
      <div className="cover-topline"><span>BOOKNOOK EDITION</span><BookOpen size={15} /></div>
      <div className="cover-art"><span>{initials}</span></div>
      <div className="cover-title">{book.title}</div>
      <div className="cover-author">{book.author}</div>
      <div className="cover-bottom">{book.year || 'КНИГА'} <span>✳</span></div>
    </div>
    <div className="book-card-info">
      <div className="book-card-heading"><div><h3>{book.title}</h3><p>{book.author}</p></div><button className="more-button" aria-label="Открыть книгу" onClick={e => { e.stopPropagation(); onOpen(book); }}><MoreHorizontal size={19}/></button></div>
      <div className="book-meta"><span className={`status status-${book.status === 'Прочитана' ? 'done' : book.status === 'Читаю' ? 'reading' : 'planned'}`}>{book.status}</span><span className="genre-label">{book.genre || 'Без жанра'}</span></div>
      {book.rating > 0 && <div className="rating-line">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} fill={i < book.rating ? 'currentColor' : 'none'} />)}</div>}
    </div>
  </article>;
}
