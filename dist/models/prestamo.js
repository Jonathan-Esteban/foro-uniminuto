"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.devolverLibro = exports.getPrestamosByCliente = exports.createPrestamo = void 0;
const createPrestamo = (prestamo) => {
    return new Promise((resolve, reject) => {
        const db = require('../database').getDatabase();
        db.run('INSERT INTO prestamos (id_libro, id_cliente, fecha_prestamo) VALUES (?, ?, ?)', [prestamo.id_libro, prestamo.id_cliente, prestamo.fecha_prestamo], function (err) {
            if (err)
                reject(err);
            else
                resolve(this.lastID);
        });
    });
};
exports.createPrestamo = createPrestamo;
const getPrestamosByCliente = (idCliente) => {
    return new Promise((resolve, reject) => {
        const db = require('../database').getDatabase();
        db.all(`SELECT p.*, l.titulo as titulo_libro, c.nombre as nombre_cliente 
       FROM prestamos p 
       JOIN libros l ON p.id_libro = l.id 
       JOIN clientes c ON p.id_cliente = c.id 
       WHERE p.id_cliente = ? 
       ORDER BY p.fecha_prestamo DESC`, [idCliente], (err, rows) => {
            if (err)
                reject(err);
            else
                resolve(rows);
        });
    });
};
exports.getPrestamosByCliente = getPrestamosByCliente;
const devolverLibro = (idPrestamo) => {
    return new Promise((resolve, reject) => {
        const db = require('../database').getDatabase();
        const fechaDevolucion = new Date().toISOString().split('T')[0];
        db.run('UPDATE prestamos SET fecha_devolucion = ? WHERE id = ?', [fechaDevolucion, idPrestamo], (err) => {
            if (err)
                reject(err);
            else
                resolve();
        });
    });
};
exports.devolverLibro = devolverLibro;
