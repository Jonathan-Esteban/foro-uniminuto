"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDatabase = exports.initializeDatabase = void 0;
const sqlite3_1 = __importDefault(require("sqlite3"));
const db = new sqlite3_1.default.Database(':memory:');
const initializeDatabase = () => {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            // Crear tabla de libros
            db.run(`CREATE TABLE libros (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        autor TEXT NOT NULL,
        estado TEXT DEFAULT 'disponible'
      )`, (err) => {
                if (err)
                    reject(err);
            });
            // Crear tabla de clientes
            db.run(`CREATE TABLE clientes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        correo TEXT NOT NULL UNIQUE
      )`, (err) => {
                if (err)
                    reject(err);
            });
            // Crear tabla de préstamos
            db.run(`CREATE TABLE prestamos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_libro INTEGER NOT NULL,
        id_cliente INTEGER NOT NULL,
        fecha_prestamo TEXT NOT NULL,
        fecha_devolucion TEXT,
        FOREIGN KEY (id_libro) REFERENCES libros (id),
        FOREIGN KEY (id_cliente) REFERENCES clientes (id)
      )`, (err) => {
                if (err)
                    reject(err);
                // Insertar datos de ejemplo
                insertSampleData().then(resolve).catch(reject);
            });
        });
    });
};
exports.initializeDatabase = initializeDatabase;
const insertSampleData = async () => {
    const sampleBooks = [
        { titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez' },
        { titulo: '1984', autor: 'George Orwell' },
        { titulo: 'Don Quijote de la Mancha', autor: 'Miguel de Cervantes' }
    ];
    const sampleClients = [
        { nombre: 'Juan Pérez', correo: 'juan@email.com' },
        { nombre: 'María García', correo: 'maria@email.com' }
    ];
    for (const book of sampleBooks) {
        await new Promise((resolve, reject) => {
            db.run('INSERT INTO libros (titulo, autor) VALUES (?, ?)', [book.titulo, book.autor], (err) => err ? reject(err) : resolve());
        });
    }
    for (const client of sampleClients) {
        await new Promise((resolve, reject) => {
            db.run('INSERT INTO clientes (nombre, correo) VALUES (?, ?)', [client.nombre, client.correo], (err) => err ? reject(err) : resolve());
        });
    }
};
const getDatabase = () => {
    return db;
};
exports.getDatabase = getDatabase;
