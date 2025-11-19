const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

// Servir arquivos estáticos (html, css, js)
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Rota para entregar o roteiro JSON para o frontend
app.get('/api/roteiro', (req, res) => {
    const roteiroPath = path.join(__dirname, 'roteiro.json');
    fs.readFile(roteiroPath, 'utf8', (err, data) => {
        if (err) {
            res.status(500).send('Erro ao ler roteiro');
            return;
        }
        res.json(JSON.parse(data));
    });
});

// Rota simulada de upload (apenas para o MVP aceitar a requisição)
app.post('/api/upload', (req, res) => {
    // Aqui você processaria o arquivo real com Multer em produção
    // Para o MVP, apenas simulamos sucesso
    setTimeout(() => {
        res.json({ status: 'success', message: 'Arquivo recebido' });
    }, 1000);
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    console.log(`Acesse http://localhost:${PORT}/chat.html para iniciar`);
});