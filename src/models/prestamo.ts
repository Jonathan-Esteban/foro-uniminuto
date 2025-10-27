import { getDatabase } from '../database';

export interface Prestamo {
  id?: number;
  id_libro: number;
  id_cliente: number;
  fecha_prestamo: string;
  fecha_devolucion?: string;
}

export interface PrestamoCompleto extends Prestamo {
  titulo_libro?: string;
  nombre_cliente?: string;
}

export const createPrestamo = (prestamo: Prestamo): Promise<number> => {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    
    db.run(
      'INSERT INTO prestamos (id_libro, id_cliente, fecha_prestamo) VALUES (?, ?, ?)',
      [prestamo.id_libro, prestamo.id_cliente, prestamo.fecha_prestamo],
      function(err: Error | null) {
        if (err) {
          console.error('Error en createPrestamo:', err);
          reject(err);
        } else {
          console.log('Préstamo insertado con ID:', (this as any).lastID);
          resolve((this as any).lastID);
        }
      }
    );
  });
};

export const getPrestamosByCliente = (idCliente: number): Promise<PrestamoCompleto[]> => {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    
    db.all(
      `SELECT p.*, l.titulo as titulo_libro, c.nombre as nombre_cliente 
       FROM prestamos p 
       JOIN libros l ON p.id_libro = l.id 
       JOIN clientes c ON p.id_cliente = c.id 
       WHERE p.id_cliente = ? 
       ORDER BY p.fecha_prestamo DESC`,
      [idCliente],
      (err: Error | null, rows: PrestamoCompleto[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
};

export const devolverLibro = (idPrestamo: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    const fechaDevolucion = new Date().toISOString().split('T')[0];
    
    db.run(
      'UPDATE prestamos SET fecha_devolucion = ? WHERE id = ?',
      [fechaDevolucion, idPrestamo],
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