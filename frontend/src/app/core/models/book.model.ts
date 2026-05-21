export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  category?: string | null;
  totalCopies: number;
  availableCopies: number;
  shelfLocation?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookCreateRequest {
  title: string;
  author: string;
  isbn: string;
  category?: string;
  totalCopies: number;
  shelfLocation?: string;
}

export interface BookUpdateRequest {
  title: string;
  author: string;
  category?: string;
  totalCopies: number;
  shelfLocation?: string;
}
