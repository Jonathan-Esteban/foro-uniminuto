import express from 'express';
import cors from 'cors';
import path from 'path';
import { initializeDatabase } from './database';
import prestamosRoutes from './routes/prestamos';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Routes
app.use('/api', prestamosRoutes);

// Ruta principal - servir el archivo HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Inicializar servidor
const startServer = async () => {
  try {
    await initializeDatabase();
    console.log('Base de datos inicializada correctamente');
    
    app.listen(PORT, () => {
      console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
    process.exit(1);
  }
};

startServer();