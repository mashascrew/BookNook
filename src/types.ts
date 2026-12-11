export type ReadingStatus = 'Запланирована' | 'Читаю' | 'Прочитана';

export interface Book {
  id: string;
  title: string;
  author: string;
  genre: string;
  year: string;
  status: ReadingStatus;
  annotation: string;
  summary: string;
  rating: number;
  createdAt: string;
  coverTone: string;
}
