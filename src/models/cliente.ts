import { getDatabase } from '../database';

export interface Cliente {
  id?: number;
  nombre: string;
  correo: string;
}

export const createCliente = (cliente: Cliente): Promise<number> => {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    
    db.run(
      'INSERT INTO clientes (nombre, correo) VALUES (?, ?)',
      [cliente.nombre, cliente.correo],
      function(err: Error | null) {
        if (err) {
          reject(err);
        } else {
          resolve((this as any).lastID);
        }
      }
    );
  });
};

export const getClienteById = (id: number): Promise<Cliente | undefined> => {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    
    db.get(
      'SELECT * FROM clientes WHERE id = ?',
      [id],
      (err: Error | null, row: Cliente) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      }
    );
  });
};

export const getAllClientes = (): Promise<Cliente[]> => {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    
    db.all(
      'SELECT * FROM clientes',
      (err: Error | null, rows: Cliente[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
};