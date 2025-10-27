"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prestamo_1 = require("../models/prestamo");
const libro_1 = require("../models/libro");
const cliente_1 = require("../models/cliente");
const router = (0, express_1.Router)();
// Registrar nuevo préstamo
router.post('/prestamos', async (req, res) => {
    try {
        const { id_libro, id_cliente } = req.body;
        if (!id_libro || !id_cliente) {
            return res.status(400).json({ error: 'Faltan campos requeridos' });
        }
        // Verificar que el libro existe y está disponible
        const libro = await (0, libro_1.getLibroById)(id_libro);
        if (!libro) {
            return res.status(404).json({ error: 'Libro no encontrado' });
        }
        if (libro.estado !== 'disponible') {
            return res.status(400).json({ error: 'El libro no está disponible' });
        }
        // Verificar que el cliente existe
        const cliente = await (0, cliente_1.getClienteById)(id_cliente);
        if (!cliente) {
            return res.status(404).json({ error: 'Cliente no encontrado' });
        }
        const prestamo = {
            id_libro,
            id_cliente,
            fecha_prestamo: new Date().toISOString().split('T')[0]
        };
        const prestamoId = await (0, prestamo_1.createPrestamo)(prestamo);
        // Actualizar estado del libro
        await (0, libro_1.updateLibroEstado)(id_libro, 'prestado');
        res.status(201).json({
            message: 'Préstamo registrado exitosamente',
            id: prestamoId
        });
    }
    catch (error) {
        console.error('Error al registrar préstamo:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});
// Registrar nuevo libro
router.post('/libros', async (req, res) => {
    try {
        const { titulo, autor } = req.body;
        if (!titulo || !autor) {
            return res.status(400).json({ error: 'Faltan campos requeridos' });
        }
        const libroId = await (0, libro_1.createLibro)({ titulo, autor, estado: 'disponible' });
        res.status(201).json({
            message: 'Libro registrado exitosamente',
            id: libroId
        });
    }
    catch (error) {
        console.error('Error al registrar libro:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});
// Registrar nuevo cliente
router.post('/clientes', async (req, res) => {
    try {
        const { nombre, correo } = req.body;
        if (!nombre || !correo) {
            return res.status(400).json({ error: 'Faltan campos requeridos' });
        }
        const clienteId = await (0, cliente_1.createCliente)({ nombre, correo });
        res.status(201).json({
            message: 'Cliente registrado exitosamente',
            id: clienteId
        });
    }
    catch (error) {
        console.error('Error al registrar cliente:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});
// Listar libros disponibles
router.get('/libros/disponibles', async (req, res) => {
    try {
        const libros = await (0, libro_1.getLibrosDisponibles)();
        res.json(libros);
    }
    catch (error) {
        console.error('Error al obtener libros disponibles:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});
// Obtener historial de préstamos por cliente
router.get('/prestamos/cliente/:id', async (req, res) => {
    try {
        const idCliente = parseInt(req.params.id);
        const prestamos = await (0, prestamo_1.getPrestamosByCliente)(idCliente);
        res.json(prestamos);
    }
    catch (error) {
        console.error('Error al obtener préstamos del cliente:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});
// Listar todos los clientes
router.get('/clientes', async (req, res) => {
    try {
        const clientes = await (0, cliente_1.getAllClientes)();
        res.json(clientes);
    }
    catch (error) {
        console.error('Error al obtener clientes:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});
// Devolver libro
router.post('/prestamos/devolver/:id', async (req, res) => {
    try {
        const idPrestamo = parseInt(req.params.id);
        // Obtener información del préstamo para actualizar el libro
        const db = require('../database').getDatabase();
        const prestamo = await new Promise((resolve, reject) => {
            db.get('SELECT * FROM prestamos WHERE id = ?', [idPrestamo], (err, row) => {
                if (err)
                    reject(err);
                else
                    resolve(row);
            });
        });
        if (!prestamo) {
            return res.status(404).json({ error: 'Préstamo no encontrado' });
        }
        await (0, prestamo_1.devolverLibro)(idPrestamo);
        await (0, libro_1.updateLibroEstado)(prestamo.id_libro, 'disponible');
        res.json({ message: 'Libro devuelto exitosamente' });
    }
    catch (error) {
        console.error('Error al devolver libro:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});
exports.default = router;
