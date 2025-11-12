const API_URL = 'http://localhost:3001/api/sensor'; 

async function ambilDanParseData() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();

        document.getElementById('tampil-suhu-max').textContent = data.suhumax;
        document.getElementById('tampil-suhu-min').textContent = data.suhumin;
        document.getElementById('tampil-suhu-rata').textContent = data.suhurata;

        const listElement = document.getElementById('list-data-max');
        listElement.innerHTML = '';

        if (data.nilai_suhu_max_humid_max.length === 0) {
            listElement.innerHTML = '<li class="list-item">Tidak ada data detail.</li>';
        }

        data.nilai_suhu_max_humid_max.forEach(item => {
            const li = document.createElement('li');
            li.className = 'list-item';
            li.innerHTML = `
                <span class="timestamp">${item.timestamp}</span>
                <span class="details">Suhu: ${item.suhun} | Humid: ${item.humid} | Cerah: ${item.kecerahan}</span>
            `;
            listElement.appendChild(li);
        });

        const tableBody = document.getElementById('all-data-body');
        tableBody.innerHTML = '';

        if (data.all_sensor_data.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5">Tidak ada riwayat data.</td></tr>';
        }

        data.all_sensor_data.forEach(row => {
            const tr = document.createElement('tr');
            const timestamp = new Date(row.timestamp).toLocaleString('id-ID'); 
            
            tr.innerHTML = `
                <td>${row.id}</td>
                <td>${timestamp}</td>
                <td>${row.suhu}</td>
                <td>${row.humidity}</td>
                <td>${row.lux}</td>
            `;
            tableBody.appendChild(tr);
        });

        const jsonString = JSON.stringify(data, null, 2);
        document.getElementById('raw-json-output').textContent = jsonString;


    } catch (error) {
        console.error('Gagal mengambil atau mem-parsing data:', error);
        document.querySelector('.container').innerHTML = 
            `<div class="error">
                <h1>Oops! Terjadi Error</h1>
                <p>Gagal terhubung ke API di <strong>${API_URL}</strong>.</p>
                <p>Pastikan server Node.js (server.js) sudah berjalan.</p>
            </div>`;
    }
}

ambilDanParseData();