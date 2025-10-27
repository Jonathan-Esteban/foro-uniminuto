"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllClientes = exports.getClienteById = exports.createCliente = void 0;
const createCliente = (cliente) => {
    return new Promise((resolve, reject) => {
        const db = require('../database').getDatabase();
        db.run('INSERT INTO clientes (nombre, correo) VALUES (?, ?)', [cliente.nombre, cliente.correo], function (err) {
            if (err)
                reject(err);
            else
                resolve(this.lastID);
        });
    });
};
exports.createCliente = createCliente;
const getClienteById = (id) => {
    return new Promise((resolve, reject) => {
        const db = require('../database').getDatabase();
        db.get('SELECT * FROM clientes WHERE id = ?', [id], (err, row) => {
            if (err)
                reject(err);
            else
                resolve(row);
        });
    });
};
exports.getClienteById = getClienteById;
const getAllClientes = () => {
    return new Promise((resolve, reject) => {
        const db = require('../database').getDatabase();
        db.all('SELECT * FROM clientes', (err, rows) => {
            if (err)
                reject(err);
            else
                resolve(rows);
        });
    });
};
exports.getAllClientes = getAllClientes;
