"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const database_1 = require("./database");
const prestamos_1 = __importDefault(require("./routes/prestamos"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
// Routes
app.use('/api', prestamos_1.default);
// Ruta principal - servir el archivo HTML
app.get('/', (req, res) => {
    res.sendFile(path_1.default.join(__dirname, '../public/index.html'));
});
// Inicializar servidor
const startServer = async () => {
    try {
        await (0, database_1.initializeDatabase)();
        console.log('Base de datos inicializada correctamente');
        app.listen(PORT, () => {
            console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
        });
    }
    catch (error) {
        console.error('Error al inicializar la base de datos:', error);
        process.exit(1);
    }
};
startServer();
