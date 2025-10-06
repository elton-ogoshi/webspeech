/**
 * Main Application Controller
 * Orchestrates the Portuguese real-time transcription demo
 */

class SpeechRecognitionApp {
    constructor() {
        this.transcriptionEngine = new TranscriptionEngine();
        this.audioFileTranscription = new AudioFileTranscription(this.transcriptionEngine);
        this.metricsCalculator = new MetricsCalculator();
        this.metricsDisplay = new MetricsDisplay();
        this.latencyChart = new LatencyChart('latencyCanvas');
        
        this.currentMode = 'microphone'; // 'microphone' or 'file'
        this.currentLang = 'pt-BR';
        this.processLocally = false;
        this.isActive = false;
        
        this.initializeElements();
        this.setupEventListeners();
        this.setupTranscriptionCallbacks();
        this.checkCompatibility();
        this.checkOnDeviceAvailability();
    }

    initializeElements() {
        this.elements = {
            // Audio source selection
            audioSourceRadios: document.querySelectorAll('input[name="audioSource"]'),
            microphoneControls: document.getElementById('microphoneControls'),
            fileControls: document.getElementById('fileControls'),
            
            // Language and processing mode
            languageSelect: document.getElementById('languageSelect'),
            processingModeRadios: document.querySelectorAll('input[name="processingMode"]'),
            onDeviceStatus: document.getElementById('onDeviceStatus'),
            onDeviceStatusText: document.getElementById('onDeviceStatusText'),
            installResourcesBtn: document.getElementById('installResourcesBtn'),
            
            // Microphone controls
            startBtn: document.getElementById('startBtn'),
            stopBtn: document.getElementById('stopBtn'),
            micStatus: document.getElementById('micStatus'),
            
            // File controls
            audioFileInput: document.getElementById('audioFileInput'),
            playFileBtn: document.getElementById('playFileBtn'),
            stopFileBtn: document.getElementById('stopFileBtn'),
            audioPlayer: document.getElementById('audioPlayer'),
            
            // Reference text
            referenceText: document.getElementById('referenceText'),
            clearReferenceBtn: document.getElementById('clearReferenceBtn'),
            
            // Transcription output
            interimText: document.getElementById('interimText'),
            finalText: document.getElementById('finalText'),
            clearTranscriptionBtn: document.getElementById('clearTranscriptionBtn'),
            
            // Compatibility warning
            compatibilityWarning: document.getElementById('compatibilityWarning')
        };

        // Setup audio file transcription
        this.audioFileTranscription.setAudioElement(this.elements.audioPlayer);
    }

    setupEventListeners() {
        // Audio source selection
        this.elements.audioSourceRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.switchAudioSource(e.target.value);
            });
        });

        // Language selection
        this.elements.languageSelect?.addEventListener('change', (e) => {
            this.changeLanguage(e.target.value);
        });

        // Processing mode selection
        this.elements.processingModeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.changeProcessingMode(e.target.value);
            });
        });

        // Install resources button
        this.elements.installResourcesBtn?.addEventListener('click', () => {
            this.installOnDeviceResources();
        });

        // Microphone controls
        this.elements.startBtn?.addEventListener('click', () => {
            this.startMicrophoneTranscription();
        });

        this.elements.stopBtn?.addEventListener('click', () => {
            this.stopMicrophoneTranscription();
        });

        // File controls
        this.elements.audioFileInput?.addEventListener('change', (e) => {
            this.loadAudioFile(e.target.files[0]);
        });

        this.elements.playFileBtn?.addEventListener('click', () => {
            this.startFileTranscription();
        });

        this.elements.stopFileBtn?.addEventListener('click', () => {
            this.stopFileTranscription();
        });

        // Reference text controls
        this.elements.clearReferenceBtn?.addEventListener('click', () => {
            this.clearReferenceText();
        });

        this.elements.referenceText?.addEventListener('input', () => {
            this.calculateWER();
        });

        // Transcription controls
        this.elements.clearTranscriptionBtn?.addEventListener('click', () => {
            this.clearTranscription();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case ' ':
                        e.preventDefault();
                        if (this.currentMode === 'microphone') {
                            this.isActive ? this.stopMicrophoneTranscription() : this.startMicrophoneTranscription();
                        }
                        break;
                    case 'r':
                        e.preventDefault();
                        this.clearTranscription();
                        break;
                }
            }
        });
    }

    setupTranscriptionCallbacks() {
        this.transcriptionEngine.onStart(() => {
            this.isActive = true;
            this.updateUI();
            this.metricsDisplay.updateStatus('Ativo - Ouvindo...', true);
            console.log('🎤 Transcrição iniciada');
        });

        this.transcriptionEngine.onStop(() => {
            this.isActive = false;
            this.updateUI();
            this.metricsDisplay.updateStatus('Parado');
            console.log('🔇 Transcrição parada');
        });

        this.transcriptionEngine.onResult((result) => {
            this.displayTranscription(result);
            this.calculateWER();
            this.metricsDisplay.updateWordCount(this.transcriptionEngine.getTotalWords());
        });

        this.transcriptionEngine.onLatencyUpdate((current, average) => {
            this.metricsCalculator.addLatency(current);
            this.metricsDisplay.updateLatency(current, average);
            this.latencyChart.addDataPoint(current);
        });

        this.transcriptionEngine.onError((error) => {
            this.handleTranscriptionError(error);
        });
    }

    switchAudioSource(source) {
        this.currentMode = source;
        
        if (source === 'microphone') {
            this.elements.microphoneControls.style.display = 'flex';
            this.elements.fileControls.style.display = 'none';
            
            // Stop any file playback
            if (this.isActive && this.elements.audioPlayer) {
                this.elements.audioPlayer.pause();
            }
        } else {
            this.elements.microphoneControls.style.display = 'none';
            this.elements.fileControls.style.display = 'block';
            
            // Stop any microphone transcription
            if (this.isActive) {
                this.transcriptionEngine.stop();
            }
        }

        console.log(`🔄 Fonte de áudio alterada para: ${source}`);
    }

    startMicrophoneTranscription() {
        if (!this.transcriptionEngine.isSupported()) {
            this.showError('Web Speech Recognition não é suportado neste navegador');
            return;
        }

        const success = this.transcriptionEngine.start();
        if (success) {
            this.elements.micStatus.textContent = 'Iniciando...';
            this.elements.micStatus.className = 'status status-listening';
        } else {
            this.showError('Falha ao iniciar reconhecimento de voz');
        }
    }

    stopMicrophoneTranscription() {
        const success = this.transcriptionEngine.stop();
        if (success) {
            this.elements.micStatus.textContent = 'Parando...';
            this.elements.micStatus.className = 'status';
        }
    }

    loadAudioFile(file) {
        if (!file) return;

        const success = this.audioFileTranscription.loadFile(file);
        if (success) {
            this.elements.playFileBtn.disabled = false;
            console.log(`📁 Arquivo carregado: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);
        } else {
            this.showError('Falha ao carregar arquivo de áudio');
        }
    }

    startFileTranscription() {
        const success = this.audioFileTranscription.play();
        if (success) {
            this.elements.playFileBtn.disabled = true;
            this.elements.stopFileBtn.disabled = false;
        } else {
            this.showError('Falha ao iniciar reprodução do arquivo');
        }
    }

    stopFileTranscription() {
        const success = this.audioFileTranscription.stop();
        if (success) {
            this.elements.playFileBtn.disabled = false;
            this.elements.stopFileBtn.disabled = true;
        }
    }

    displayTranscription(result) {
        if (this.elements.interimText) {
            this.elements.interimText.textContent = result.interim;
        }

        if (this.elements.finalText && result.newFinal) {
            // Append new final text
            const currentText = this.elements.finalText.textContent;
            this.elements.finalText.textContent = currentText + result.newFinal + ' ';
            
            // Auto-scroll to bottom
            this.elements.finalText.scrollTop = this.elements.finalText.scrollHeight;
        }
    }

    calculateWER() {
        const referenceText = this.elements.referenceText?.value.trim();
        const recognizedText = this.transcriptionEngine.getFinalTranscript();

        if (!referenceText || !recognizedText) {
            this.metricsDisplay.clear();
            return;
        }

        const werResult = this.metricsCalculator.calculateWER(referenceText, recognizedText);
        this.metricsDisplay.updateWER(werResult);

        console.log(`📊 WER: ${werResult.wer}%`, werResult.breakdown);
    }

    clearReferenceText() {
        if (this.elements.referenceText) {
            this.elements.referenceText.value = '';
            this.calculateWER();
        }
    }

    clearTranscription() {
        // Clear transcription engine
        this.transcriptionEngine.clear();
        
        // Clear display elements
        if (this.elements.interimText) {
            this.elements.interimText.textContent = '';
        }
        if (this.elements.finalText) {
            this.elements.finalText.textContent = '';
        }

        // Clear metrics
        this.metricsCalculator.clear();
        this.metricsDisplay.clear();
        this.latencyChart.clear();

        console.log('🧹 Transcrição limpa');
    }

    handleTranscriptionError(error) {
        let errorMessage = 'Erro no reconhecimento de voz';
        
        switch(error) {
            case 'network':
                if (this.processLocally) {
                    // Network errors should not occur in on-device mode
                    errorMessage = '⚠️ Erro de rede detectado. Verifique se o modo on-device está funcionando corretamente.';
                    console.warn('Network error in on-device mode - this may indicate fallback to cloud');
                } else {
                    errorMessage = '❌ Erro de conexão de rede. Considere usar o modo local (on-device).';
                }
                break;
            case 'not-allowed':
                errorMessage = 'Permissão de microfone negada';
                break;
            case 'service-not-allowed':
                errorMessage = 'Serviço de reconhecimento não permitido';
                break;
            case 'bad-grammar':
                errorMessage = 'Erro de gramática no reconhecimento';
                break;
            case 'language-not-supported':
                errorMessage = 'Idioma não suportado';
                if (this.processLocally) {
                    errorMessage += '. Recursos on-device podem não estar instalados.';
                    // Suggest downloading resources
                    this.checkOnDeviceAvailability();
                }
                break;
            case 'no-speech':
                errorMessage = 'Nenhuma fala detectada';
                // Don't treat as critical error
                console.log('ℹ️ No speech detected, continuing...');
                return; // Don't show error toast for this
            case 'audio-capture':
                errorMessage = 'Falha na captura de áudio';
                break;
            default:
                errorMessage = `Erro: ${error}`;
        }

        this.showError(errorMessage);
        this.metricsDisplay.updateStatus(`Erro: ${error}`, false);
    }

    showError(message) {
        console.error('❌', message);
        
        // Update status in UI
        if (this.elements.micStatus) {
            this.elements.micStatus.textContent = message;
            this.elements.micStatus.className = 'status status-error';
        }
        
        // Could also show a toast notification here
        this.showToast(message, 'error');
    }

    showToast(message, type = 'info') {
        // Simple toast notification
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#dc2626' : '#2563eb'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            font-weight: 500;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    updateUI() {
        if (this.currentMode === 'microphone') {
            if (this.elements.startBtn) {
                this.elements.startBtn.disabled = this.isActive;
                this.elements.startBtn.classList.toggle('recording', this.isActive);
            }
            
            if (this.elements.stopBtn) {
                this.elements.stopBtn.disabled = !this.isActive;
            }
            
            if (this.elements.micStatus && this.isActive) {
                this.elements.micStatus.textContent = 'Ouvindo... (Ctrl+Space para parar)';
                this.elements.micStatus.className = 'status status-listening';
            } else if (this.elements.micStatus) {
                this.elements.micStatus.textContent = 'Pronto para iniciar (Ctrl+Space)';
                this.elements.micStatus.className = 'status';
            }
        }
    }

    checkCompatibility() {
        if (!this.transcriptionEngine.isSupported()) {
            if (this.elements.compatibilityWarning) {
                this.elements.compatibilityWarning.style.display = 'block';
            }
            
            // Disable microphone controls
            if (this.elements.startBtn) {
                this.elements.startBtn.disabled = true;
            }
            
            console.warn('⚠️ Web Speech Recognition não é suportado neste navegador');
        } else {
            console.log('✅ Web Speech Recognition disponível');
        }
    }

    async checkOnDeviceAvailability() {
        const status = await this.transcriptionEngine.checkAvailability(
            this.currentLang,
            this.processLocally
        );
        this.updateOnDeviceStatus(status);
    }

    async changeLanguage(lang) {
        if (this.isActive) {
            this.showToast('Pare a transcrição antes de mudar o idioma', 'error');
            // Reset select to current language
            if (this.elements.languageSelect) {
                this.elements.languageSelect.value = this.currentLang;
            }
            return;
        }

        this.currentLang = lang;
        this.transcriptionEngine.setLanguage(lang);
        
        // Recheck availability for new language
        if (this.processLocally) {
            await this.checkOnDeviceAvailability();
        }

        console.log(`🌍 Idioma alterado para: ${lang}`);
    }

    async changeProcessingMode(mode) {
        if (this.isActive) {
            this.showToast('Pare a transcrição antes de mudar o modo de processamento', 'error');
            // Reset radio to current mode
            this.elements.processingModeRadios.forEach(radio => {
                radio.checked = radio.value === (this.processLocally ? 'on-device' : 'cloud');
            });
            return;
        }

        this.processLocally = (mode === 'on-device');
        this.transcriptionEngine.setProcessLocally(this.processLocally);
        
        // Show/hide on-device status
        if (this.elements.onDeviceStatus) {
            this.elements.onDeviceStatus.style.display = this.processLocally ? 'block' : 'none';
        }

        // Check availability
        if (this.processLocally) {
            await this.checkOnDeviceAvailability();
        }

        console.log(`☁️/📱 Modo alterado para: ${mode}`);
    }

    updateOnDeviceStatus(status) {
        if (!this.elements.onDeviceStatusText || !this.elements.installResourcesBtn) return;

        switch (status) {
            case 'available':
                this.elements.onDeviceStatusText.textContent = '✅ Recursos disponíveis offline';
                this.elements.onDeviceStatusText.style.color = '#16a34a';
                this.elements.installResourcesBtn.style.display = 'none';
                break;
            
            case 'downloadable':
                this.elements.onDeviceStatusText.textContent = '📥 Recursos podem ser baixados';
                this.elements.onDeviceStatusText.style.color = '#f59e0b';
                this.elements.installResourcesBtn.style.display = 'inline-block';
                break;
            
            case 'downloading':
                this.elements.onDeviceStatusText.textContent = '⬇️ Baixando recursos...';
                this.elements.onDeviceStatusText.style.color = '#3b82f6';
                this.elements.installResourcesBtn.style.display = 'none';
                this.elements.installResourcesBtn.disabled = true;
                break;
            
            case 'unavailable':
                this.elements.onDeviceStatusText.textContent = '❌ Modo local não disponível';
                this.elements.onDeviceStatusText.style.color = '#dc2626';
                this.elements.installResourcesBtn.style.display = 'none';
                // Switch back to cloud mode
                this.processLocally = false;
                this.transcriptionEngine.setProcessLocally(false);
                this.elements.processingModeRadios.forEach(radio => {
                    if (radio.value === 'cloud') radio.checked = true;
                });
                this.showToast('Modo local não suportado. Usando modo nuvem.', 'error');
                break;
        }
    }

    async installOnDeviceResources() {
        if (!this.elements.installResourcesBtn) return;

        this.elements.installResourcesBtn.disabled = true;
        this.elements.onDeviceStatusText.textContent = '⬇️ Instalando recursos...';
        this.elements.onDeviceStatusText.style.color = '#3b82f6';

        const success = await this.transcriptionEngine.installResources(this.currentLang);
        
        if (success) {
            this.showToast(`Recursos instalados com sucesso para ${this.currentLang}`, 'info');
            await this.checkOnDeviceAvailability();
        } else {
            this.showToast('Falha ao instalar recursos', 'error');
            this.elements.installResourcesBtn.disabled = false;
            this.elements.onDeviceStatusText.textContent = '❌ Erro na instalação';
            this.elements.onDeviceStatusText.style.color = '#dc2626';
        }
    }
}

// CSS for toast animations
const toastStyles = document.createElement('style');
toastStyles.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(toastStyles);

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Iniciando Demo de Transcrição em Português');
    window.speechApp = new SpeechRecognitionApp();
});

// Export for potential external use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SpeechRecognitionApp };
}
