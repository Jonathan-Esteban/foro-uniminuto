"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateLibroEstado = exports.getLibroById = exports.getLibrosDisponibles = exports.createLibro = void 0;
const createLibro = (libro) => {
    return new Promise((resolve, reject) => {
        const db = require('../database').getDatabase();
        db.run('INSERT INTO libros (titulo, autor, estado) VALUES (?, ?, ?)', [libro.titulo, libro.autor, libro.estado || 'disponible'], function (err) {
            if (err)
                reject(err);
            else
                resolve(this.lastID);
        });
    });
};
exports.createLibro = createLibro;
const getLibrosDisponibles = () => {
    return new Promise((resolve, reject) => {
        const db = require('../database').getDatabase();
        db.all('SELECT * FROM libros WHERE estado = "disponible"', (err, rows) => {
            if (err)
                reject(err);
            else
                resolve(rows);
        });
    });
};
exports.getLibrosDisponibles = getLibrosDisponibles;
const getLibroById = (id) => {
    return new Promise((resolve, reject) => {
        const db = require('../database').getDatabase();
        db.get('SELECT * FROM libros WHERE id = ?', [id], (err, row) => {
            if (err)
                reject(err);
            else
                resolve(row);
        });
    });
};
exports.getLibroById = getLibroById;
const updateLibroEstado = (id, estado) => {
    return new Promise((resolve, reject) => {
        const db = require('../database').getDatabase();
        db.run('UPDATE libros SET estado = ? WHERE id = ?', [estado, id], (err) => {
            if (err)
                reject(err);
            else
                resolve();
        });
    });
};
exports.updateLibroEstado = updateLibroEstado;
