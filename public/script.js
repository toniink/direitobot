let scriptData = {};
const chatBox = document.getElementById('chat-box');
const controls = document.getElementById('controls');
const fileInput = document.getElementById('file-input');

// 1. Carregar o roteiro ao iniciar
async function init() {
    try {
        const response = await fetch('/api/roteiro');
        scriptData = await response.json();
        processStep('start'); // Começa pelo passo 'start'
    } catch (error) {
        console.error("Erro ao carregar roteiro:", error);
        addMessage("bot", "Erro ao conectar com o servidor.");
    }
}

// 2. Processar um passo do JSON
function processStep(stepId) {
    const step = scriptData[stepId];
    if (!step) return;

    // Adiciona a mensagem do bot
    if (step.message) {
        addMessage('bot', step.message);
    }

    // Limpa controles anteriores
    controls.innerHTML = '';

    // Decide o que mostrar baseado no tipo
    if (step.type === 'buttons') {
        renderButtons(step.options);
    } else if (step.type === 'upload') {
        renderUploadButton(step.nextStep);
    } else if (step.type === 'wait') {
        // Simula "Digitando" ou "Analisando"
        setTimeout(() => {
            processStep(step.nextStep);
        }, step.delay || 2000);
    } else if (step.type === 'redirect') {
        // Espera um pouco e redireciona
        setTimeout(() => {
            window.location.href = step.target;
        }, 2500);
    }
}

// 3. Renderizar mensagem na tela
function addMessage(sender, text) {
    const div = document.createElement('div');
    div.classList.add('message', sender === 'bot' ? 'bot-msg' : 'user-msg');
    
    // Converte quebras de linha \n para <br> e markdown simples de negrito
    let formattedText = text.replace(/\n/g, '<br>');
    formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    div.innerHTML = formattedText;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight; // Rolar para baixo
}

// 4. Renderizar Botões
function renderButtons(options) {
    const container = document.createElement('div');
    container.className = 'button-grid';

    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt.label;
        btn.onclick = () => {
            addMessage('user', opt.label); // Mostra o que o usuário clicou
            controls.innerHTML = ''; // Remove botões após clique
            processStep(opt.nextStep);
        };
        container.appendChild(btn);
    });

    controls.appendChild(container);
}

// 5. Lógica de Upload
function renderUploadButton(nextStepId) {
    const btn = document.createElement('button');
    btn.className = 'option-btn upload-btn';
    btn.innerText = '📎 Enviar PDF';
    
    btn.onclick = () => {
        fileInput.click(); // Aciona o input hidden
    };

    fileInput.onchange = async (e) => {
        if (e.target.files.length > 0) {
            const file = e.target.files[0];
            addMessage('user', `Enviei o arquivo: ${file.name}`);
            controls.innerHTML = ''; // Limpa botão
            
            // Envia para API fake
            try {
                await fetch('/api/upload', { method: 'POST' });
                processStep(nextStepId); // Vai para "analyzing"
            } catch (err) {
                addMessage('bot', 'Erro no envio.');
            }
        }
    };

    controls.appendChild(btn);
}

// Inicia o chat
init();