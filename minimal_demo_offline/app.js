/**
 * Minimal Offline Speech Recognition Demo
 * On-device transcription for pt-BR
 */

class OfflineTranscription {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.finalTranscript = '';
        this.interimTranscript = '';
        
        this.initElements();
        this.initRecognition();
        this.checkAvailability();
    }

    initElements() {
        this.elements = {
            statusBox: document.getElementById('statusBox'),
            statusText: document.getElementById('statusText'),
            startBtn: document.getElementById('startBtn'),
            stopBtn: document.getElementById('stopBtn'),
            installBtn: document.getElementById('installBtn'),
            interim: document.getElementById('interim'),
            final: document.getElementById('final')
        };

        // Event listeners
        this.elements.startBtn.addEventListener('click', () => this.start());
        this.elements.stopBtn.addEventListener('click', () => this.stop());
        this.elements.installBtn.addEventListener('click', () => this.install());
    }

    initRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            this.updateStatus('unavailable', 'Navegador não suportado');
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'pt-BR';

        // Event handlers
        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateStatus('listening', 'Ouvindo...');
            this.elements.startBtn.disabled = true;
            this.elements.stopBtn.disabled = false;
        };

        this.recognition.onresult = (event) => {
            let interim = '';
            let final = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    final += transcript + ' ';
                } else {
                    interim += transcript;
                }
            }

            if (final) {
                this.finalTranscript += final;
                this.elements.final.textContent = this.finalTranscript;
            }
            
            this.interimTranscript = interim;
            this.elements.interim.textContent = interim;
        };

        this.recognition.onend = () => {
            this.isListening = false;
            this.updateStatus('available', 'Pronto para usar offline');
            this.elements.startBtn.disabled = false;
            this.elements.stopBtn.disabled = true;
        };

        this.recognition.onerror = (event) => {
            console.error('Recognition error:', event.error);
            
            if (event.error === 'network') {
                this.updateStatus('available', 'Modo offline ativo');
            } else if (event.error === 'no-speech') {
                // Ignore no-speech errors
                return;
            } else {
                this.updateStatus('unavailable', `Erro: ${event.error}`);
            }
        };
    }

    async checkAvailability() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            this.updateStatus('unavailable', 'API não disponível');
            return;
        }

        // Check if new on-device API is available
        if (typeof SpeechRecognition.available === 'function') {
            try {
                const status = await SpeechRecognition.available({
                    langs: ['pt-BR'],
                    processLocally: true
                });

                console.log('On-device status:', status);

                if (status === 'available') {
                    this.updateStatus('available', 'Pronto para usar offline');
                    this.elements.startBtn.disabled = false;
                } else if (status === 'downloadable') {
                    this.updateStatus('downloadable', 'Recursos precisam ser instalados');
                    this.elements.installBtn.style.display = 'inline-block';
                } else if (status === 'downloading') {
                    this.updateStatus('downloadable', 'Baixando recursos...');
                    this.elements.installBtn.disabled = true;
                } else {
                    this.updateStatus('unavailable', 'On-device não disponível');
                    console.warn('Fallback to cloud mode may be used');
                }
            } catch (error) {
                console.error('Error checking availability:', error);
                this.updateStatus('available', 'Usando modo padrão');
                this.elements.startBtn.disabled = false;
            }
        } else {
            // Fallback: API not available, assume cloud mode works
            this.updateStatus('available', 'Modo nuvem disponível');
            this.elements.startBtn.disabled = false;
            console.warn('On-device API not supported, using cloud mode');
        }
    }

    async install() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition || typeof SpeechRecognition.install !== 'function') {
            alert('Instalação não suportada neste navegador');
            return;
        }

        this.updateStatus('downloadable', 'Instalando recursos...');
        this.elements.installBtn.disabled = true;

        try {
            const success = await SpeechRecognition.install({
                langs: ['pt-BR'],
                processLocally: true
            });

            if (success) {
                this.updateStatus('available', 'Recursos instalados com sucesso!');
                this.elements.installBtn.style.display = 'none';
                this.elements.startBtn.disabled = false;
            } else {
                this.updateStatus('unavailable', 'Falha na instalação');
                this.elements.installBtn.disabled = false;
            }
        } catch (error) {
            console.error('Installation error:', error);
            this.updateStatus('unavailable', 'Erro na instalação');
            this.elements.installBtn.disabled = false;
        }
    }

    start() {
        if (!this.recognition) {
            alert('Reconhecimento de voz não disponível');
            return;
        }

        // Configure on-device mode if supported
        if (this.recognition.options !== undefined) {
            this.recognition.options = {
                langs: ['pt-BR'],
                processLocally: true
            };
            console.log('On-device mode enabled');
        } else {
            console.warn('On-device API not supported, using default mode');
        }

        // Clear previous transcription
        this.finalTranscript = '';
        this.interimTranscript = '';
        this.elements.final.textContent = '';
        this.elements.interim.textContent = '';

        try {
            this.recognition.start();
        } catch (error) {
            console.error('Start error:', error);
            alert('Erro ao iniciar: ' + error.message);
        }
    }

    stop() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }

    updateStatus(type, message) {
        this.elements.statusBox.className = `status-box ${type}`;
        this.elements.statusText.textContent = message;
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('Minimal Offline Transcription Demo');
    new OfflineTranscription();
});
