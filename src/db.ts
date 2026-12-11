import Dexie, { type Table } from 'dexie';
import type { Book } from './types';

class BookNookDatabase extends Dexie {
  books!: Table<Book, string>;

  constructor() {
    super('BookNookDatabase');

    this.version(1).stores({
      books: 'id, title, author, genre, status, createdAt'
    });
  }
}

export const db = new BookNookDatabase();