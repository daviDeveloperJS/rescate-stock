require('dotenv').config()
const {Pool} = require('pg')

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function probarConexion() {
    try {
        await pool.query('SELECT NOW()');//hace la conexion indicando la hora actual del servidor
        console.log('Data base conectado!');
    } catch (error) {
        console.log('no se pudo conectar:', error.message);
    }
}

probarConexion();

module.exports=pool