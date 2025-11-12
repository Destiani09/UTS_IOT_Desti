const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const port = 3001;

const dbConfig = {
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'uts_iot'
};

app.use(cors());

app.get('/api/sensor', async (req, res) => {
    
    let connection;
    let response = {};

    try {
        connection = await mysql.createConnection(dbConfig);

        const [stats] = await connection.execute(
            "SELECT MAX(suhu) as suhumax, MIN(suhu) as suhumin, AVG(suhu) as suhurata FROM data_sensor"
        );
        response.suhumax = parseFloat(stats[0].suhumax);
        response.suhumin = parseFloat(stats[0].suhumin);
        response.suhurata = Math.round(stats[0].suhurata * 100) / 100;

        const sql_max_data = `
            SELECT id as idx, suhu as suhun, humidity as humid, lux as kecerahan, timestamp
            FROM data_sensor
            WHERE suhu = (SELECT MAX(suhu) FROM data_sensor)
              AND humidity = (SELECT MAX(humidity) FROM data_sensor)
        `;
        const [rows_max] = await connection.execute(sql_max_data);
        
        response.nilai_suhu_max_humid_max = rows_max.map(row => ({
            ...row,
            idx: parseInt(row.idx),
            suhun: parseFloat(row.suhun),
            humid: parseFloat(row.humid),
            kecerahan: parseFloat(row.kecerahan)
        }));

        response.month_year_max = rows_max.map(row => {
            const date = new Date(row.timestamp);
            return { month_year: `${date.getMonth() + 1}-${date.getFullYear()}` };
        });
        
        const [all_rows] = await connection.execute(
            "SELECT id, suhu, humidity, lux, timestamp FROM data_sensor ORDER BY timestamp DESC"
        );
        response.all_sensor_data = all_rows;

        res.json(response);

    } catch (e) {
        res.status(500).json({ error: true, message: 'Koneksi database gagal: ' + e.message });
    } finally {
        if (connection) {
            await connection.end();
        }
    }
});

app.listen(port, () => {
    console.log(`Server Node.js berjalan di http://localhost:${port}`);
    console.log(`Endpoint API tersedia di http://localhost:${port}/api/sensor`);
});