/**
 * Speech Recognition Metrics Module
 * Handles WER calculation, latency tracking, and visualization
 */

class MetricsCalculator {
    constructor() {
        this.werHistory = [];
        this.latencyHistory = [];
        this.maxHistoryLength = 100;
    }

    /**
     * Calculate Word Error Rate using Levenshtein distance
     * WER = (S + D + I) / N
     * Where S = substitutions, D = deletions, I = insertions, N = total words in reference
     */
    calculateWER(referenceText, recognizedText) {
        if (!referenceText || !recognizedText) {
            return {
                wer: 0,
                breakdown: { substitutions: 0, deletions: 0, insertions: 0 },
                referenceLength: 0,
                recognizedLength: 0
            };
        }

        // Normalize and split into words
        const reference = this.normalizeText(referenceText).split(/\s+/).filter(w => w.length > 0);
        const recognized = this.normalizeText(recognizedText).split(/\s+/).filter(w => w.length > 0);

        if (reference.length === 0) {
            return {
                wer: recognized.length > 0 ? 100 : 0,
                breakdown: { substitutions: 0, deletions: 0, insertions: recognized.length },
                referenceLength: 0,
                recognizedLength: recognized.length
            };
        }

        // Calculate edit distance and operations
        const { distance, operations } = this.levenshteinWithOperations(reference, recognized);
        
        // Count operation types
        const breakdown = operations.reduce((acc, op) => {
            acc[op.type + 's']++;
            return acc;
        }, { substitutions: 0, deletions: 0, insertions: 0 });

        const wer = (distance / reference.length) * 100;

        const result = {
            wer: Math.round(wer * 100) / 100,
            breakdown,
            referenceLength: reference.length,
            recognizedLength: recognized.length,
            operations,
            distance
        };

        this.werHistory.push(result);
        if (this.werHistory.length > this.maxHistoryLength) {
            this.werHistory.shift();
        }

        return result;
    }

    /**
     * Normalize text for comparison
     */
    normalizeText(text) {
        return text
            .toLowerCase()
            .replace(/[.,!?;:()[\]{}""'']/g, '') // Remove punctuation
            .replace(/\s+/g, ' ') // Normalize whitespace
            .trim();
    }

    /**
     * Levenshtein distance with operation tracking
     */
    levenshteinWithOperations(reference, recognized) {
        const m = reference.length;
        const n = recognized.length;

        // Create distance matrix
        const dp = Array(m + 1).fill().map(() => Array(n + 1).fill(0));
        const operations = Array(m + 1).fill().map(() => Array(n + 1).fill().map(() => []));

        // Initialize base cases
        for (let i = 0; i <= m; i++) {
            dp[i][0] = i;
            if (i > 0) {
                operations[i][0] = [...operations[i-1][0], { type: 'deletion', position: i-1, word: reference[i-1] }];
            }
        }

        for (let j = 0; j <= n; j++) {
            dp[0][j] = j;
            if (j > 0) {
                operations[0][j] = [...operations[0][j-1], { type: 'insertion', position: j-1, word: recognized[j-1] }];
            }
        }

        // Fill the matrix
        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                if (reference[i-1] === recognized[j-1]) {
                    dp[i][j] = dp[i-1][j-1];
                    operations[i][j] = [...operations[i-1][j-1]];
                } else {
                    const substitution = dp[i-1][j-1] + 1;
                    const deletion = dp[i-1][j] + 1;
                    const insertion = dp[i][j-1] + 1;

                    const minCost = Math.min(substitution, deletion, insertion);
                    dp[i][j] = minCost;

                    if (minCost === substitution) {
                        operations[i][j] = [...operations[i-1][j-1], 
                            { type: 'substitution', position: i-1, reference: reference[i-1], recognized: recognized[j-1] }];
                    } else if (minCost === deletion) {
                        operations[i][j] = [...operations[i-1][j], 
                            { type: 'deletion', position: i-1, word: reference[i-1] }];
                    } else {
                        operations[i][j] = [...operations[i][j-1], 
                            { type: 'insertion', position: j-1, word: recognized[j-1] }];
                    }
                }
            }
        }

        return {
            distance: dp[m][n],
            operations: operations[m][n]
        };
    }

    /**
     * Add latency measurement
     */
    addLatency(latency) {
        this.latencyHistory.push({
            value: latency,
            timestamp: Date.now()
        });

        if (this.latencyHistory.length > this.maxHistoryLength) {
            this.latencyHistory.shift();
        }
    }

    /**
     * Get average latency
     */
    getAverageLatency() {
        if (this.latencyHistory.length === 0) return 0;
        const sum = this.latencyHistory.reduce((acc, item) => acc + item.value, 0);
        return Math.round(sum / this.latencyHistory.length);
    }

    /**
     * Get latency statistics
     */
    getLatencyStats() {
        if (this.latencyHistory.length === 0) {
            return { min: 0, max: 0, avg: 0, current: 0 };
        }

        const values = this.latencyHistory.map(item => item.value);
        return {
            min: Math.min(...values),
            max: Math.max(...values),
            avg: this.getAverageLatency(),
            current: values[values.length - 1]
        };
    }

    /**
     * Clear all metrics history
     */
    clear() {
        this.werHistory = [];
        this.latencyHistory = [];
    }
}

/**
 * Real-time Latency Chart Visualization
 */
class LatencyChart {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.data = [];
        this.maxDataPoints = 50;
        
        if (this.canvas) {
            this.setupCanvas();
        }
    }

    setupCanvas() {
        // Set canvas size for high DPI displays
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        
        this.ctx.scale(dpr, dpr);
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
    }

    addDataPoint(latency) {
        this.data.push(latency);
        if (this.data.length > this.maxDataPoints) {
            this.data.shift();
        }
        this.draw();
    }

    draw() {
        if (!this.ctx || this.data.length === 0) return;

        const width = this.canvas.width / (window.devicePixelRatio || 1);
        const height = this.canvas.height / (window.devicePixelRatio || 1);

        // Clear canvas
        this.ctx.clearRect(0, 0, width, height);

        // Calculate scales
        const maxLatency = Math.max(...this.data, 100); // Minimum scale of 100ms
        const padding = 20;
        const chartWidth = width - 2 * padding;
        const chartHeight = height - 2 * padding;

        // Draw grid
        this.drawGrid(padding, chartWidth, chartHeight, maxLatency);

        // Draw line chart
        this.ctx.strokeStyle = '#2563eb';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();

        for (let i = 0; i < this.data.length; i++) {
            const x = padding + (i / (this.maxDataPoints - 1)) * chartWidth;
            const y = height - padding - (this.data[i] / maxLatency) * chartHeight;

            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }

        this.ctx.stroke();

        // Draw points
        this.ctx.fillStyle = '#2563eb';
        for (let i = 0; i < this.data.length; i++) {
            const x = padding + (i / (this.maxDataPoints - 1)) * chartWidth;
            const y = height - padding - (this.data[i] / maxLatency) * chartHeight;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 3, 0, 2 * Math.PI);
            this.ctx.fill();
        }
    }

    drawGrid(padding, chartWidth, chartHeight, maxLatency) {
        this.ctx.strokeStyle = '#e2e8f0';
        this.ctx.lineWidth = 1;
        this.ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
        this.ctx.fillStyle = '#64748b';

        // Horizontal grid lines (latency levels)
        const latencySteps = 5;
        for (let i = 0; i <= latencySteps; i++) {
            const y = padding + (i / latencySteps) * chartHeight;
            const latency = Math.round(maxLatency * (1 - i / latencySteps));

            this.ctx.beginPath();
            this.ctx.moveTo(padding, y);
            this.ctx.lineTo(padding + chartWidth, y);
            this.ctx.stroke();

            // Labels
            this.ctx.fillText(`${latency}ms`, 5, y + 4);
        }

        // Vertical grid lines (time)
        const timeSteps = 4;
        for (let i = 0; i <= timeSteps; i++) {
            const x = padding + (i / timeSteps) * chartWidth;
            
            this.ctx.beginPath();
            this.ctx.moveTo(x, padding);
            this.ctx.lineTo(x, padding + chartHeight);
            this.ctx.stroke();
        }
    }

    clear() {
        this.data = [];
        if (this.ctx) {
            const width = this.canvas.width / (window.devicePixelRatio || 1);
            const height = this.canvas.height / (window.devicePixelRatio || 1);
            this.ctx.clearRect(0, 0, width, height);
        }
    }
}

/**
 * Metrics Display Manager
 */
class MetricsDisplay {
    constructor() {
        this.elements = {
            werValue: document.getElementById('werValue'),
            werBreakdown: document.getElementById('werBreakdown'),
            avgLatency: document.getElementById('avgLatency'),
            currentLatency: document.getElementById('currentLatency'),
            wordCount: document.getElementById('wordCount'),
            recognitionStatus: document.getElementById('recognitionStatus')
        };
    }

    updateWER(werResult) {
        if (!this.elements.werValue) return;

        this.elements.werValue.textContent = `${werResult.wer}%`;
        this.elements.werValue.className = this.getWERClass(werResult.wer);

        if (this.elements.werBreakdown) {
            const breakdown = werResult.breakdown;
            this.elements.werBreakdown.innerHTML = `
                <div>Substituições: ${breakdown.substitutions}</div>
                <div>Deleções: ${breakdown.deletions}</div>
                <div>Inserções: ${breakdown.insertions}</div>
                <div>Palavras ref/rec: ${werResult.referenceLength}/${werResult.recognizedLength}</div>
            `;
        }
    }

    updateLatency(current, average) {
        if (this.elements.currentLatency) {
            this.elements.currentLatency.textContent = `${current}ms`;
        }
        
        if (this.elements.avgLatency) {
            this.elements.avgLatency.textContent = `${average}ms`;
        }
    }

    updateWordCount(count) {
        if (this.elements.wordCount) {
            this.elements.wordCount.textContent = count.toString();
        }
    }

    updateStatus(status, isActive = false) {
        if (!this.elements.recognitionStatus) return;

        this.elements.recognitionStatus.textContent = status;
        this.elements.recognitionStatus.className = isActive ? 'status-active' : '';
    }

    getWERClass(wer) {
        if (wer <= 5) return 'wer-excellent';
        if (wer <= 15) return 'wer-good';
        if (wer <= 30) return 'wer-fair';
        return 'wer-poor';
    }

    clear() {
        Object.values(this.elements).forEach(element => {
            if (element && element.textContent !== undefined) {
                element.textContent = '-';
                element.className = '';
            }
        });

        if (this.elements.werBreakdown) {
            this.elements.werBreakdown.innerHTML = '';
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MetricsCalculator, LatencyChart, MetricsDisplay };
}
