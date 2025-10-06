/**
 * Portuguese Real-Time Speech Transcription Module
 * Uses Web Speech Recognition API for Portuguese (pt-BR)
 */

class TranscriptionEngine {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.finalTranscript = '';
        this.interimTranscript = '';
        this.startTime = null;
        this.chunkEndTimes = [];
        this.latencies = [];
        this.currentLang = 'pt-BR';
        this.processLocally = false;
        this.callbacks = {
            onResult: null,
            onError: null,
            onStart: null,
            onStop: null,
            onLatencyUpdate: null,
            onAvailabilityChange: null
        };
        
        this.initializeRecognition();
    }

    initializeRecognition() {
        // Check browser compatibility
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            this.showCompatibilityWarning();
            return;
        }

        this.recognition = new SpeechRecognition();
        
        // Configure recognition settings
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = this.currentLang;
        this.recognition.maxAlternatives = 1;
        
        this.setupEventHandlers();
    }

    setupEventHandlers() {
        if (!this.recognition) return;

        this.recognition.onstart = () => {
            this.isListening = true;
            this.startTime = Date.now();
            console.log('🎤 Reconhecimento iniciado');
            
            if (this.callbacks.onStart) {
                this.callbacks.onStart();
            }
        };

        this.recognition.onresult = (event) => {
            this.processResults(event);
        };

        this.recognition.onerror = (event) => {
            console.error('Erro no reconhecimento:', event.error);
            this.isListening = false;
            
            if (this.callbacks.onError) {
                this.callbacks.onError(event.error);
            }
        };

        this.recognition.onend = () => {
            this.isListening = false;
            console.log('🔇 Reconhecimento finalizado');
            
            if (this.callbacks.onStop) {
                this.callbacks.onStop();
            }
        };

        // Track when speech ends to measure latency accurately
        this.recognition.onspeechend = () => {
            const chunkEnd = Date.now();
            this.chunkEndTimes.push(chunkEnd);
            console.log('🔇 Fim da fala detectado:', chunkEnd);
        };
    }

    processResults(event) {
        let interimTranscript = '';
        let finalTranscript = '';

        // Process all results
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const transcript = result[0].transcript;

            if (result.isFinal) {
                finalTranscript += transcript;
                
                // Calculate latency for this final result (end of audio to transcription)
                if (this.chunkEndTimes.length > 0) {
                    const chunkEnd = this.chunkEndTimes.shift();
                    const latency = Date.now() - chunkEnd;
                    this.latencies.push(latency);
                    
                    if (this.callbacks.onLatencyUpdate) {
                        this.callbacks.onLatencyUpdate(latency, this.getAverageLatency());
                    }
                    
                    console.log(`⏱️ Latência (fim áudio → transcrição): ${latency}ms`);
                }
            } else {
                interimTranscript += transcript;
            }
        }

        // Update transcripts
        if (finalTranscript) {
            this.finalTranscript += finalTranscript;
        }
        this.interimTranscript = interimTranscript;

        // Trigger callback with results
        if (this.callbacks.onResult) {
            this.callbacks.onResult({
                final: this.finalTranscript,
                interim: this.interimTranscript,
                newFinal: finalTranscript,
                timestamp: Date.now()
            });
        }
    }

    async start() {
        if (!this.recognition) {
            console.error('Speech Recognition não disponível');
            return false;
        }

        if (this.isListening) {
            console.log('Já está ouvindo');
            return false;
        }

        // Reset state
        this.finalTranscript = '';
        this.interimTranscript = '';
        this.latencies = [];
        this.chunkEndTimes = [];

        // Configure on-device options if supported
        if (this.processLocally && this.recognition.options !== undefined) {
            this.recognition.options = {
                langs: [this.currentLang],
                processLocally: true
            };
            console.log(`🔒 On-device mode enabled for ${this.currentLang}`);
        } else {
            // Fallback to traditional lang setting
            this.recognition.lang = this.currentLang;
            if (this.processLocally) {
                console.warn('⚠️ On-device mode not supported by browser, using cloud mode');
            }
        }

        try {
            this.recognition.start();
            return true;
        } catch (error) {
            console.error('Erro ao iniciar reconhecimento:', error);
            return false;
        }
    }

    stop() {
        if (!this.recognition || !this.isListening) {
            return false;
        }

        try {
            this.recognition.stop();
            return true;
        } catch (error) {
            console.error('Erro ao parar reconhecimento:', error);
            return false;
        }
    }

    restart() {
        if (this.isListening) {
            this.stop();
            setTimeout(() => this.start(), 100);
        }
    }

    // Getters for metrics
    getAverageLatency() {
        if (this.latencies.length === 0) return 0;
        const sum = this.latencies.reduce((a, b) => a + b, 0);
        return Math.round(sum / this.latencies.length);
    }

    getCurrentLatency() {
        return this.latencies.length > 0 ? this.latencies[this.latencies.length - 1] : 0;
    }

    getLatencyHistory() {
        return [...this.latencies];
    }

    getTotalWords() {
        return this.finalTranscript.trim().split(/\s+/).filter(word => word.length > 0).length;
    }

    getFinalTranscript() {
        return this.finalTranscript;
    }

    // Event callback setters
    onResult(callback) {
        this.callbacks.onResult = callback;
    }

    onError(callback) {
        this.callbacks.onError = callback;
    }

    onStart(callback) {
        this.callbacks.onStart = callback;
    }

    onStop(callback) {
        this.callbacks.onStop = callback;
    }

    onLatencyUpdate(callback) {
        this.callbacks.onLatencyUpdate = callback;
    }

    // Utility methods
    showCompatibilityWarning() {
        const warning = document.getElementById('compatibilityWarning');
        if (warning) {
            warning.style.display = 'block';
        }
    }

    isSupported() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        return !!SpeechRecognition;
    }

    clear() {
        this.finalTranscript = '';
        this.interimTranscript = '';
        this.latencies = [];
        this.chunkEndTimes = [];
    }

    // On-device recognition methods
    setLanguage(lang) {
        this.currentLang = lang;
        if (this.recognition) {
            this.recognition.lang = lang;
        }
        console.log(`🌍 Language set to: ${lang}`);
    }

    setProcessLocally(enabled) {
        this.processLocally = enabled;
        console.log(`📱 On-device mode: ${enabled ? 'enabled' : 'disabled'}`);
    }

    async checkAvailability(lang, processLocally) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            return 'unavailable';
        }

        // Check if static available method exists (new API)
        if (typeof SpeechRecognition.available === 'function') {
            try {
                const options = {
                    langs: [lang],
                    processLocally: processLocally
                };
                const status = await SpeechRecognition.available(options);
                console.log(`✓ Availability for ${lang} (on-device: ${processLocally}): ${status}`);
                return status;
            } catch (error) {
                console.error('Error checking availability:', error);
                return 'unavailable';
            }
        } else {
            // Fallback for browsers without new API
            // Assume cloud-based is available if SpeechRecognition exists
            return processLocally ? 'unavailable' : 'available';
        }
    }

    async installResources(lang) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition || typeof SpeechRecognition.install !== 'function') {
            console.warn('⚠️ Install method not supported');
            return false;
        }

        try {
            const options = {
                langs: [lang],
                processLocally: true
            };
            const success = await SpeechRecognition.install(options);
            
            if (success) {
                console.log(`✓ Resources installed successfully for ${lang}`);
            } else {
                console.error(`✗ Failed to install resources for ${lang}`);
            }
            
            return success;
        } catch (error) {
            console.error('Error installing resources:', error);
            return false;
        }
    }

    onAvailabilityChange(callback) {
        this.callbacks.onAvailabilityChange = callback;
    }
}

/**
 * Audio File Transcription Handler
 * Handles audio file playback with synchronized transcription
 */
class AudioFileTranscription {
    constructor(transcriptionEngine) {
        this.transcriptionEngine = transcriptionEngine;
        this.audioElement = null;
        this.isPlaying = false;
        this.currentFile = null;
    }

    setAudioElement(audioElement) {
        this.audioElement = audioElement;
        this.setupAudioEventHandlers();
    }

    setupAudioEventHandlers() {
        if (!this.audioElement) return;

        this.audioElement.onplay = () => {
            this.isPlaying = true;
            // Start transcription when audio plays
            this.transcriptionEngine.start();
        };

        this.audioElement.onpause = () => {
            this.isPlaying = false;
            this.transcriptionEngine.stop();
        };

        this.audioElement.onended = () => {
            this.isPlaying = false;
            this.transcriptionEngine.stop();
        };
    }

    loadFile(file) {
        if (!this.audioElement) {
            console.error('Audio element não configurado');
            return false;
        }

        this.currentFile = file;
        const url = URL.createObjectURL(file);
        this.audioElement.src = url;
        
        console.log(`📁 Arquivo carregado: ${file.name}`);
        return true;
    }

    play() {
        if (!this.audioElement || !this.currentFile) {
            console.error('Nenhum arquivo carregado');
            return false;
        }

        try {
            this.audioElement.play();
            return true;
        } catch (error) {
            console.error('Erro ao reproduzir áudio:', error);
            return false;
        }
    }

    stop() {
        if (!this.audioElement) return false;

        try {
            this.audioElement.pause();
            this.audioElement.currentTime = 0;
            this.transcriptionEngine.stop();
            return true;
        } catch (error) {
            console.error('Erro ao parar áudio:', error);
            return false;
        }
    }

    getCurrentTime() {
        return this.audioElement ? this.audioElement.currentTime : 0;
    }

    getDuration() {
        return this.audioElement ? this.audioElement.duration : 0;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TranscriptionEngine, AudioFileTranscription };
}
