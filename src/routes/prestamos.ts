import { Router, Request, Response } from 'express';
import { createPrestamo, getPrestamosByCliente, devolverLibro } from '../models/prestamo';
import { createLibro, getLibrosDisponibles, updateLibroEstado, getLibroById } from '../models/libro';
import { createCliente, getClienteById, getAllClientes } from '../models/cliente';
import { getDatabase } from '../database';

const router = Router();

// Registrar nuevo préstamo
router.post('/prestamos', async (req: Request, res: Response) => {
  try {
    const { id_libro, id_cliente } = req.body;
    
    console.log('Datos recibidos para préstamo:', { id_libro, id_cliente });
    
    if (!id_libro || !id_cliente) {
      return res.status(400).json({ error: 'Faltan campos requeridos: id_libro e id_cliente' });
    }

    // Verificar que el libro existe y está disponible
    const libro = await getLibroById(parseInt(id_libro));
    console.log('Libro encontrado:', libro);
    
    if (!libro) {
      return res.status(404).json({ error: 'Libro no encontrado' });
    }
    if (libro.estado !== 'disponible') {
      return res.status(400).json({ error: 'El libro no está disponible' });
    }

    // Verificar que el cliente existe
    const cliente = await getClienteById(parseInt(id_cliente));
    console.log('Cliente encontrado:', cliente);
    
    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    const prestamo = {
      id_libro: parseInt(id_libro),
      id_cliente: parseInt(id_cliente),
      fecha_prestamo: new Date().toISOString().split('T')[0]
    };

    console.log('Creando préstamo:', prestamo);

    const prestamoId = await createPrestamo(prestamo);
    console.log('Préstamo creado con ID:', prestamoId);
    
    // Actualizar estado del libro
    await updateLibroEstado(parseInt(id_libro), 'prestado');
    console.log('Estado del libro actualizado');

    res.status(201).json({ 
      message: 'Préstamo registrado exitosamente', 
      id: prestamoId 
    });
  } catch (error) {
    console.error('Error al registrar préstamo:', error);
    
    // Solución corregida para TypeScript
    if (error instanceof Error) {
        res.status(500).json({ error: 'Error interno del servidor: ' + error.message });
    } else {
        res.status(500).json({ error: 'Error interno del servidor desconocido' });
    }
  }
});

// Registrar nuevo libro
router.post('/libros', async (req: Request, res: Response) => {
  try {
    const { titulo, autor } = req.body;
    
    if (!titulo || !autor) {
      return res.status(400).json({ error: 'Faltan campos requeridos: título y autor' });
    }

    const libroId = await createLibro({ 
      titulo: titulo.toString(), 
      autor: autor.toString(), 
      estado: 'disponible' 
    });
    
    res.status(201).json({ 
      message: 'Libro registrado exitosamente', 
      id: libroId 
    });
  } catch (error) {
    console.error('Error al registrar libro:', error);
    
    if (error instanceof Error) {
        res.status(500).json({ error: 'Error interno del servidor: ' + error.message });
    } else {
        res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
});

// Registrar nuevo cliente
router.post('/clientes', async (req: Request, res: Response) => {
  try {
    const { nombre, correo } = req.body;
    
    if (!nombre || !correo) {
      return res.status(400).json({ error: 'Faltan campos requeridos: nombre y correo' });
    }

    const clienteId = await createCliente({ 
      nombre: nombre.toString(), 
      correo: correo.toString() 
    });
    
    res.status(201).json({ 
      message: 'Cliente registrado exitosamente', 
      id: clienteId 
    });
  } catch (error) {
    console.error('Error al registrar cliente:', error);
    
    if (error instanceof Error) {
        res.status(500).json({ error: 'Error interno del servidor: ' + error.message });
    } else {
        res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
});

// Listar libros disponibles
router.get('/libros/disponibles', async (req: Request, res: Response) => {
  try {
    const libros = await getLibrosDisponibles();
    res.json(libros);
  } catch (error) {
    console.error('Error al obtener libros disponibles:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener historial de préstamos por cliente
router.get('/prestamos/cliente/:id', async (req: Request, res: Response) => {
  try {
    const idCliente = parseInt(req.params.id);
    const prestamos = await getPrestamosByCliente(idCliente);
    res.json(prestamos);
  } catch (error) {
    console.error('Error al obtener préstamos del cliente:', error);
    
    if (error instanceof Error) {
        res.status(500).json({ error: 'Error interno del servidor: ' + error.message });
    } else {
        res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
});

// Listar todos los clientes
router.get('/clientes', async (req: Request, res: Response) => {
  try {
    const clientes = await getAllClientes();
    res.json(clientes);
  } catch (error) {
    console.error('Error al obtener clientes:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Listar todos los libros
router.get('/libros', async (req: Request, res: Response) => {
  try {
    const db = getDatabase();
    const libros = await new Promise<any[]>((resolve, reject) => {
      db.all('SELECT * FROM libros', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
    res.json(libros);
  } catch (error) {
    console.error('Error al obtener libros:', error);
    
    if (error instanceof Error) {
        res.status(500).json({ error: 'Error interno del servidor: ' + error.message });
    } else {
        res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
});

// Devolver libro
router.post('/prestamos/devolver/:id', async (req: Request, res: Response) => {
  try {
    const idPrestamo = parseInt(req.params.id);
    
    // Obtener información del préstamo para actualizar el libro
    const db = getDatabase();
    const prestamo: any = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM prestamos WHERE id = ?', [idPrestamo], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!prestamo) {
      return res.status(404).json({ error: 'Préstamo no encontrado' });
    }

    await devolverLibro(idPrestamo);
    await updateLibroEstado(prestamo.id_libro, 'disponible');

    res.json({ message: 'Libro devuelto exitosamente' });
  } catch (error) {
    console.error('Error al devolver libro:', error);
    
    if (error instanceof Error) {
        res.status(500).json({ error: 'Error interno del servidor: ' + error.message });
    } else {
        res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
});

export default router;