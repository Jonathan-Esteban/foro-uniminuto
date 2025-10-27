import { Database } from 'sqlite3';
import { getDatabase } from '../database';

export interface Libro {
  id?: number;
  titulo: string;
  autor: string;
  estado: 'disponible' | 'prestado';
}

export const createLibro = (libro: Libro): Promise<number> => {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    
    db.run(
      'INSERT INTO libros (titulo, autor, estado) VALUES (?, ?, ?)',
      [libro.titulo, libro.autor, libro.estado || 'disponible'],
      function(err: Error | null) {
        if (err) {
          reject(err);
        } else {
          // "this" en sqlite3 tiene el contexto con lastID
          resolve((this as any).lastID);
        }
      }
    );
  });
};

export const getLibrosDisponibles = (): Promise<Libro[]> => {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    
    db.all(
      'SELECT * FROM libros WHERE estado = "disponible"',
      (err: Error | null, rows: Libro[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
};

export const getLibroById = (id: number): Promise<Libro | undefined> => {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    
    db.get(
      'SELECT * FROM libros WHERE id = ?',
      [id],
      (err: Error | null, row: Libro) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      }
    );
  });
};

export const updateLibroEstado = (id: number, estado: 'disponible' | 'prestado'): Promise<void> => {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    
    db.run(
      'UPDATE libros SET estado = ? WHERE id = ?',
      [estado, id],
      function(err: Error | null) {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      }
    );
  });
};