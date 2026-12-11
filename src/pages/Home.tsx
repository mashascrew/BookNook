import { db } from '../db';
import { useEffect, useMemo, useState } from 'react';
import { ArrowDownUp, BookMarked, BookOpen, Check, ChevronDown, LibraryBig, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import Header from '../components/Header';
import BookCard from '../components/BookCard';
import BookFormModal from '../components/BookFormModal';
import BookDetailsModal from '../components/BookDetailsModal';
import { sampleBooks } from '../data/sampleBooks';
import type { Book } from '../types';
import './styles.css';
const STORAGE_KEY = 'booknook-books-v1';
export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loaded, setLoaded] = useState(false);  
  const [activeTab, setActiveTab] = useState('library');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Все книги');
  const [genreFilter, setGenreFilter] = useState('Все жанры');
  const [sort, setSort] = useState('recent');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [selected, setSelected] = useState<Book | null>(null);
  
// Загружаем книги из базы данных
useEffect(() => {
  let cancelled = false;
  const initialize = async () => {
    try {
      const existingBooks = await db.books.toArray();
      if (existingBooks.length > 0) {
        if (!cancelled) {
          setBooks(existingBooks);
          setLoaded(true);
        }
        return;
      }
      
      // Если база пустая, переносим старые книги
      const saved = localStorage.getItem(STORAGE_KEY);
      const initialBooks: Book[] = saved
        ? JSON.parse(saved)
        : sampleBooks;

      if (initialBooks.length > 0) {
        await db.books.bulkPut(initialBooks);
      }

      if (!cancelled) {
        setBooks(initialBooks);
        setLoaded(true);
      }
    } catch (error) {
      console.error('Ошибка загрузки библиотеки:', error);

      if (!cancelled) {
        setBooks(sampleBooks);
        setLoaded(true);
      }
    }
  };

  void initialize();

  return () => {
    cancelled = true;
  };
}, []);

// Сохраняем изменения в базу данных
useEffect(() => {
  if (!loaded) return;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));

  db.transaction('rw', db.books, async () => {
    await db.books.clear();

    if (books.length > 0) {
      await db.books.bulkPut(books);
    }
  }).catch(error => {
    console.error('Ошибка сохранения библиотеки:', error);
  });
}, [books, loaded]);
  const genres = useMemo(() => ['Все жанры', ...Array.from(new Set(books.map(b => b.genre).filter(Boolean))).sort()], [books]);
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('ru');
    return books.filter(b => (!q || `${b.title} ${b.author} ${b.annotation} ${b.summary}`.toLocaleLowerCase('ru').includes(q)) && (statusFilter === 'Все книги' || b.status === statusFilter) && (genreFilter === 'Все жанры' || b.genre === genreFilter))
      .sort((a,b) => sort === 'title' ? a.title.localeCompare(b.title,'ru') : sort === 'author' ? a.author.localeCompare(b.author,'ru') : b.createdAt.localeCompare(a.createdAt));
  }, [books, query, statusFilter, genreFilter, sort]);
  const counts = { all: books.length, read: books.filter(b => b.status === 'Прочитана').length, reading: books.filter(b => b.status === 'Читаю').length, planned: books.filter(b => b.status === 'Запланирована').length };
  const saveBook = (book: Book) => { setBooks(prev => editing ? prev.map(b => b.id === book.id ? book : b) : [book, ...prev]); setFormOpen(false); setEditing(null); setSelected(null); };
  const editBook = (book: Book) => { setSelected(null); setEditing(book); setFormOpen(true); };
  const deleteBook = (book: Book) => { if (window.confirm(`Удалить книгу «${book.title}» из библиотеки?`)) { setBooks(prev => prev.filter(b => b.id !== book.id)); setSelected(null); } };
  const openAdd = () => { setEditing(null); setFormOpen(true); };
  return <div className="app-shell"><Header activeTab={activeTab} onTabChange={tab => { setActiveTab(tab); setQuery(''); }} /><main className="page-wrap">
    <section className="welcome-row"><div><p className="eyebrow"><Sparkles size={13}/> ТВОЁ ЛИЧНОЕ КНИЖНОЕ ПРОСТРАНСТВО</p><h1>Истории, которые<br/><em>остаются с тобой.</em></h1><p className="welcome-sub">Собирай любимые книги, сохраняй мысли и наблюдай за своим читательским путём.</p></div><div className="welcome-art" aria-hidden="true"><div className="art-sun"/><div className="art-book book-one"/><div className="art-book book-two"/><div className="art-book book-three"/><span className="art-star">✳</span></div></section>
    <section className="stats-strip" aria-label="Статистика библиотеки"><div className="stat-item"><span className="stat-icon"><LibraryBig size={19}/></span><div><strong>{counts.all}</strong><span>Всего книг</span></div></div><div className="stat-item"><span className="stat-icon"><BookMarked size={19}/></span><div><strong>{counts.read}</strong><span>Прочитано</span></div></div><div className="stat-item"><span className="stat-icon"><BookOpen size={19}/></span><div><strong>{counts.reading}</strong><span>Читаю сейчас</span></div></div><div className="stat-item"><span className="stat-icon"><Plus size={19}/></span><div><strong>{counts.planned}</strong><span>В планах</span></div></div></section>
    {activeTab === 'library' && <section className="library-section"><div className="section-title-row"><div><p className="eyebrow">ТВОЯ КОЛЛЕКЦИЯ</p><h2>Моя библиотека <span className="count-pill">{books.length}</span></h2></div><button className="button button-primary add-button" onClick={openAdd}><Plus size={18}/> Добавить книгу</button></div>
      <div className="toolbar"><label className="search-box"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Найти книгу или автора..." aria-label="Поиск по книгам и авторам"/>{query && <button onClick={()=>setQuery('')} aria-label="Очистить поиск">×</button>}</label><div className="filter-group"><label className="select-wrap"><span className="sr-only">Статус чтения</span><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>Все книги</option><option>Запланирована</option><option>Читаю</option><option>Прочитана</option></select><ChevronDown size={15}/></label><label className="select-wrap"><span className="sr-only">Жанр</span><select value={genreFilter} onChange={e=>setGenreFilter(e.target.value)}>{genres.map(g=><option key={g}>{g}</option>)}</select><ChevronDown size={15}/></label><label className="select-wrap sort-select"><span className="sr-only">Сортировка</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Сначала новые</option><option value="title">По названию</option><option value="author">По автору</option></select><ArrowDownUp size={15}/></label></div></div>
      {filtered.length ? <div className="books-grid">{filtered.map(book=><BookCard key={book.id} book={book} onOpen={setSelected}/>)}</div> : <div className="empty-state"><div className="empty-icon"><BookOpen size={27}/></div><h3>{books.length ? 'Ничего не найдено' : 'Здесь скоро появятся твои книги'}</h3><p>{books.length ? 'Попробуй изменить поисковый запрос или фильтры.' : 'Добавь первую книгу и начни собирать свою библиотеку.'}</p>{!books.length && <button className="button button-primary" onClick={openAdd}><Plus size={17}/> Добавить первую книгу</button>}</div>}
    </section>}
    {activeTab === 'notes' && <section className="library-section"><div className="section-title-row"><div><p className="eyebrow">МЫСЛИ И ВПЕЧАТЛЕНИЯ</p><h2>Мои заметки</h2></div><span className="muted-small">{books.filter(b=>b.annotation || b.summary).length} книг с заметками</span></div><div className="notes-grid">{books.filter(b=>b.annotation || b.summary).map(book=><article className="note-card" key={book.id}><p className="eyebrow">{book.author}</p><h3>{book.title}</h3>{book.annotation && <div><span className="note-label">АННОТАЦИЯ</span><p>{book.annotation}</p></div>}{book.summary && <div><span className="note-label">МОЙ ПЕРЕСКАЗ</span><p>{book.summary}</p></div>}<button className="text-action" onClick={()=>setSelected(book)}>Открыть книгу →</button></article>)}</div>{!books.some(b=>b.annotation || b.summary) && <div className="empty-state"><h3>Пока нет заметок</h3><p>Добавь аннотацию или собственный пересказ в карточке любой книги.</p></div>}</section>}
    {activeTab === 'stats' && <section className="library-section"><div className="section-title-row"><div><p className="eyebrow">ТВОЙ ЧИТАТЕЛЬСКИЙ ПУТЬ</p><h2>Статистика</h2></div></div><div className="stats-dashboard"><div className="big-stat-card"><span>Всего в библиотеке</span><strong>{counts.all}</strong><p>книг в твоей коллекции</p></div><div className="progress-card"><h3>Статусы чтения</h3>{[{label:'Прочитано',value:counts.read,color:'var(--brown)'},{label:'Читаю',value:counts.reading,color:'var(--sage)'},{label:'Запланировано',value:counts.planned,color:'var(--clay)'}].map(x=><div className="progress-row" key={x.label}><div><span>{x.label}</span><strong>{x.value}</strong></div><div className="progress-track"><span style={{width:`${counts.all ? x.value/counts.all*100 : 0}%`,background:x.color}}/></div></div>)}</div><div className="progress-card"><h3>Любимые жанры</h3>{Object.entries(books.reduce<Record<string,number>>((acc,b)=>{if(b.genre) acc[b.genre]=(acc[b.genre]||0)+1;return acc;},{})).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([genre,n])=><div className="genre-stat" key={genre}><span>{genre}</span><strong>{n}</strong></div>)}{!books.some(b=>b.genre) && <p className="muted-small">Жанры появятся после добавления книг.</p>}</div></div></section>}
    <footer className="app-footer"><span>BookNook <span className="footer-flower">✳</span></span><span>Место для историй и твоих мыслей.</span></footer>
  </main><BookFormModal open={formOpen} initial={editing} onClose={()=>{setFormOpen(false);setEditing(null);}} onSave={saveBook}/><BookDetailsModal book={selected} onClose={()=>setSelected(null)} onEdit={editBook} onDelete={deleteBook}/></div>;
}
