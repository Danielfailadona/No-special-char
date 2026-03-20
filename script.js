document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const inputText = document.getElementById('inputText');
    const outputText = document.getElementById('outputText');
    const convertBtn = document.getElementById('convertBtn');
    const copyBtn = document.getElementById('copyBtn');
    const copyStatus = document.getElementById('copyStatus');
    const charCount = document.getElementById('charCount');
    const singleCount = document.getElementById('singleCount');
    const doubleCount = document.getElementById('doubleCount');
    const outputCharCount = document.getElementById('outputCharCount');
    const exampleBtns = document.querySelectorAll('.example-btn');
    const clearBtn = document.querySelector('.clear-btn');
    const patternsInput = document.getElementById('patternsInput');
    const resetPatternsBtn = document.querySelector('.reset-patterns-btn');
    const removeEmojiToggle = document.getElementById('removeEmojiToggle');
    const debugLog = document.getElementById('debugLog');
    const clearDebugBtn = document.getElementById('clearDebugBtn');
    const copyDebugBtn = document.getElementById('copyDebugBtn');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const converterTab = document.querySelector('.converter-box');
    const debugTab = document.getElementById('debugTab');
    const debugBadge = document.getElementById('debugBadge');
    const conversionRulesTab = document.getElementById('conversionRulesTab');
    const conversionRulesContainer = document.getElementById('conversionRulesContainer');
    const addRuleBtn = document.getElementById('addRuleBtn');
    const saveRulesBtn = document.getElementById('saveRulesBtn');
    const resetRulesBtn = document.getElementById('resetRulesBtn');

    const defaultPatterns = ['*', '**', '***', '#', '##', '###', '####'];
    let debugCount = 0;
    let ruleCounter = 0;

    // Debug logging function
    function addDebugLog(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry ${type}`;
        logEntry.textContent = `[${timestamp}] ${message}`;
        debugLog.appendChild(logEntry);
        debugLog.scrollTop = debugLog.scrollHeight;
        console.log(`[${type.toUpperCase()}] [${timestamp}] ${message}`);
        
        // Increment debug counter
        debugCount++;
        debugBadge.textContent = debugCount;
        
        // Flash the badge for errors
        if (type === 'error') {
            debugBadge.style.background = '#dc3545';
            setTimeout(() => {
                debugBadge.style.background = '';
            }, 500);
        }
    }

    // Global error handler to catch any errors
    window.addEventListener('error', function(event) {
        addDebugLog(`GLOBAL ERROR: ${event.message} at ${event.filename}:${event.lineno}`, 'error');
        event.preventDefault();
    });

    window.addEventListener('unhandledrejection', function(event) {
        addDebugLog(`UNHANDLED PROMISE ERROR: ${event.reason}`, 'error');
        event.preventDefault();
    });

    // Clear debug log button
    clearDebugBtn.addEventListener('click', function() {
        debugLog.innerHTML = '';
        debugCount = 0;
        debugBadge.textContent = '0';
        addDebugLog('Debug log cleared', 'info');
    });

    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');

            // Remove active class from all tabs and contents
            tabBtns.forEach(b => b.classList.remove('active'));
            
            // Hide all tab contents
            if (converterTab) converterTab.classList.remove('active');
            if (conversionRulesTab) conversionRulesTab.classList.remove('active');
            if (debugTab) debugTab.classList.remove('active');

            // Add active class to selected tab
            this.classList.add('active');

            // Show corresponding content
            if (tabName === 'converter') {
                if (converterTab) converterTab.classList.add('active');
            } else if (tabName === 'conversion-rules') {
                if (conversionRulesTab) conversionRulesTab.classList.add('active');
            } else if (tabName === 'debug') {
                if (debugTab) debugTab.classList.add('active');
                // Reset counter when viewing debug tab
                debugCount = 0;
                debugBadge.textContent = '0';
            }
        });
    });

    // Create a new conversion rule element
    function createConversionRule(fromValue = '', toValue = '') {
        ruleCounter++;
        const ruleDiv = document.createElement('div');
        ruleDiv.className = 'conversion-rule';
        ruleDiv.dataset.ruleId = ruleCounter;

        ruleDiv.innerHTML = `
            <span class="rule-label">Convert:</span>
            <input type="text" class="rule-from" placeholder="Pattern to find (e.g., *)" value="${fromValue.replace(/"/g, '&quot;')}" />
            <span class="arrow-separator"><i class="fas fa-arrow-right"></i></span>
            <input type="text" class="rule-to" placeholder="Replace with (e.g., •)" value="${toValue.replace(/"/g, '&quot;')}" />
            <button type="button" class="remove-rule-btn" title="Remove rule">
                <i class="fas fa-trash"></i>
            </button>
        `;

        // Add remove functionality
        const removeBtn = ruleDiv.querySelector('.remove-rule-btn');
        removeBtn.addEventListener('click', function() {
            ruleDiv.remove();
            addDebugLog(`Rule removed: "${fromValue || '(empty)'}"`, 'info');
        });

        return ruleDiv;
    }

    // Add new rule button
    addRuleBtn.addEventListener('click', function() {
        const newRule = createConversionRule();
        conversionRulesContainer.appendChild(newRule);
        addDebugLog('New conversion rule added', 'info');
    });

    // Save rules button
    saveRulesBtn.addEventListener('click', function() {
        const rules = [];
        const ruleElements = conversionRulesContainer.querySelectorAll('.conversion-rule');

        ruleElements.forEach(rule => {
            const fromValue = rule.querySelector('.rule-from').value.trim();
            const toValue = rule.querySelector('.rule-to').value.trim();

            if (fromValue) {
                rules.push({ from: fromValue, to: toValue });
            }
        });

        // Update the patterns input in the converter tab
        const patternsString = rules.map(r => r.from).join(', ');
        patternsInput.value = patternsString || defaultPatterns.join(', ');

        addDebugLog(`Saved ${rules.length} conversion rules`, 'success');
        addDebugLog(`Patterns: [${patternsString || 'none'}]`, 'info');

        // Visual feedback
        const originalText = saveRulesBtn.innerHTML;
        saveRulesBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
        saveRulesBtn.style.background = '#218838';

        setTimeout(() => {
            saveRulesBtn.innerHTML = originalText;
            saveRulesBtn.style.background = '';
        }, 2000);
    });

    // Reset rules button
    resetRulesBtn.addEventListener('click', function() {
        conversionRulesContainer.innerHTML = '';
        ruleCounter = 0;

        // Load default rules
        const defaultRules = [
            { from: '*', to: '•' },
            { from: '**', to: '' },
            { from: '***', to: '' },
            { from: '#', to: '' },
            { from: '##', to: '' },
            { from: '###', to: '' },
        ];

        defaultRules.forEach(rule => {
            const newRule = createConversionRule(rule.from, rule.to);
            conversionRulesContainer.appendChild(newRule);
        });

        addDebugLog('Rules reset to default', 'info');
    });

    // Initialize with default rules
    resetRulesBtn.click();

    // Initial debug message
    addDebugLog('Page loaded, DOM ready', 'info');

    // Copy debug log button
    copyDebugBtn.addEventListener('click', function() {
        const logText = debugLog.textContent;
        
        if (!logText || logText.trim().length === 0) {
            addDebugLog('WARNING: Debug log is empty', 'warning');
            return;
        }

        const textArea = document.createElement('textarea');
        textArea.value = logText;
        document.body.appendChild(textArea);
        textArea.select();

        try {
            const successful = document.execCommand('copy');
            if (successful) {
                const originalText = this.innerHTML;
                this.innerHTML = '<i class="fas fa-check"></i> Copied!';
                this.style.background = '#218838';

                setTimeout(() => {
                    this.innerHTML = originalText;
                    this.style.background = '';
                }, 2000);

                addDebugLog('Debug log copied to clipboard', 'success');
            }
        } catch (err) {
            addDebugLog(`Failed to copy debug log: ${err.message}`, 'error');
        }

        document.body.removeChild(textArea);
    });

    // Character counter for input
    inputText.addEventListener('input', function() {
        charCount.textContent = this.value.length;
    });

    // Reset patterns button
    resetPatternsBtn.addEventListener('click', function() {
        patternsInput.value = defaultPatterns.join(', ');
    });

    // Example buttons
    exampleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const exampleId = this.getAttribute('data-example');
            const exampleText = document.getElementById(exampleId).textContent;
            inputText.value = exampleText;
            charCount.textContent = exampleText.length;
        });
    });
    
    // Clear button
    clearBtn.addEventListener('click', function() {
        inputText.value = '';
        outputText.innerHTML = '<div class="placeholder">Converted text will appear here...</div>';
        charCount.textContent = '0';
        singleCount.textContent = '0';
        doubleCount.textContent = '0';
        outputCharCount.textContent = '0';
        copyBtn.disabled = true;
        resetCopyStatus();
    });
    
    // Convert button - SIMPLIFIED (no alerts)
    convertBtn.addEventListener('click', function() {
        try {
            addDebugLog('=== CONVERT BUTTON CLICKED ===', 'info');

            const text = inputText.value;
            addDebugLog(`Input text length = ${text.length}`, 'info');

            if (!text.trim()) {
                addDebugLog('WARNING: Input text is empty', 'warning');
                outputText.innerHTML = '<div class="placeholder">Please enter some text first...</div>';
                copyBtn.disabled = true;
                resetCopyStatus();
                return;
            }

            // Get custom patterns from input
            const customPatterns = patternsInput.value.split(',').map(p => p.trim()).filter(p => p.length > 0);
            addDebugLog(`Custom patterns: [${customPatterns.join(', ')}]`, 'info');

            // Check if emoji removal is enabled
            const removeEmojis = removeEmojiToggle.checked;
            addDebugLog(`Remove emojis toggle = ${removeEmojis}`, 'info');

            // Process the text
            addDebugLog('Processing text...', 'info');
            const result = processText(text, customPatterns, removeEmojis);
            addDebugLog(`Processing complete. Converted length = ${result.converted.length}`, 'success');
            addDebugLog(`Stats - Emojis removed: ${result.singleAsterisks}, Patterns removed: ${result.customPatternsRemoved}`, 'info');

            // Display results
            addDebugLog('Displaying results...', 'info');
            outputText.textContent = result.converted;
            addDebugLog('outputText updated', 'success');
            
            if (singleCount) singleCount.textContent = result.singleAsterisks;
            addDebugLog('singleCount updated', 'success');
            
            if (doubleCount) doubleCount.textContent = result.customPatternsRemoved;
            addDebugLog('doubleCount updated', 'success');
            
            if (outputCharCount) outputCharCount.textContent = result.converted.length;
            addDebugLog('outputCharCount updated', 'success');

            // Enable copy button
            copyBtn.disabled = false;
            addDebugLog('Copy button enabled', 'success');
            resetCopyStatus();
            addDebugLog('=== CONVERT PROCESS FINISHED ===', 'info');
        } catch (err) {
            addDebugLog(`CONVERT ERROR: ${err.message}`, 'error');
            addDebugLog(`Stack: ${err.stack}`, 'error');
        }
    });
    
    // Copy button
    copyBtn.addEventListener('click', function() {
        addDebugLog('=== COPY BUTTON CLICKED ===', 'info');
        
        // Step 1: Check if button is disabled
        addDebugLog(`Step 1: Button disabled state = ${this.disabled}`, 'info');
        if (this.disabled) {
            addDebugLog('ERROR: Button is disabled, returning early', 'error');
            return;
        }
        addDebugLog('Step 1: Button is enabled, proceeding', 'success');

        // Step 2: Get text content
        const textToCopy = outputText.textContent;
        addDebugLog(`Step 2: Retrieved text from outputText, length = ${textToCopy.length}`, 'info');
        
        if (!textToCopy || textToCopy.length === 0) {
            addDebugLog('WARNING: Text to copy is empty', 'warning');
        } else {
            addDebugLog(`Step 2: Text preview = "${textToCopy.substring(0, 50)}${textToCopy.length > 50 ? '...' : ''}"`, 'info');
        }

        // Step 3: Create textarea element
        addDebugLog('Step 3: Creating textarea element', 'info');
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
        addDebugLog('Step 3: Textarea created and value set', 'success');

        // Step 4: Append to DOM
        addDebugLog('Step 4: Appending textarea to document.body', 'info');
        document.body.appendChild(textArea);
        addDebugLog('Step 4: Textarea appended successfully', 'success');

        // Step 5: Select the text
        addDebugLog('Step 5: Selecting text in textarea', 'info');
        textArea.select();
        addDebugLog('Step 5: Text selected', 'success');

        // Step 6: Execute copy command
        addDebugLog('Step 6: Executing document.execCommand("copy")', 'info');
        try {
            const successful = document.execCommand('copy');
            addDebugLog(`Step 6: execCommand returned = ${successful}`, successful ? 'success' : 'error');

            if (successful) {
                addDebugLog('Step 7: Copy successful, updating UI', 'success');
                copyStatus.textContent = 'Copied!';
                copyStatus.style.opacity = '1';
                copyStatus.style.color = '#28a745';

                const originalHTML = this.innerHTML;
                this.innerHTML = '<i class="fas fa-check"></i> Copied!';
                this.style.background = '#218838';

                setTimeout(() => {
                    addDebugLog('Step 8: Resetting button appearance', 'info');
                    copyStatus.style.opacity = '0';
                    this.innerHTML = originalHTML;
                    this.style.background = '';
                }, 2000);
            } else {
                addDebugLog('ERROR: execCommand returned false', 'error');
                copyStatus.textContent = 'Copy failed!';
                copyStatus.style.opacity = '1';
                copyStatus.style.color = '#dc3545';
                
                setTimeout(() => {
                    copyStatus.style.opacity = '0';
                }, 2000);
            }
        } catch (err) {
            addDebugLog(`ERROR: Exception thrown: ${err.message}`, 'error');
            copyStatus.textContent = 'Copy failed!';
            copyStatus.style.opacity = '1';
            copyStatus.style.color = '#dc3545';
            
            setTimeout(() => {
                copyStatus.style.opacity = '0';
            }, 2000);
        }

        // Step 9: Cleanup
        addDebugLog('Step 9: Removing textarea from DOM', 'info');
        document.body.removeChild(textArea);
        addDebugLog('Step 9: Textarea removed, copy process complete', 'success');
        addDebugLog('=== COPY PROCESS FINISHED ===', 'info');
    });
    
    // Clean text processing function (no alerts)
    function processText(text, patternsToRemove, removeEmojis) {
        let result = '';
        let patternsRemovedCount = 0;
        let emojisRemovedCount = 0;

        // Sort patterns by length (longest first) to match longer patterns first
        patternsToRemove.sort((a, b) => b.length - a.length);

        // Convert to array of code points to handle emojis properly
        const chars = Array.from(text);
        
        for (let i = 0; i < chars.length; i++) {
            let matched = false;
            const currentChar = chars[i];

            // Check if emoji removal is enabled and current character is an emoji
            if (removeEmojis && isEmoji(currentChar)) {
                emojisRemovedCount++;
                matched = true;
            }

            // Check if any pattern matches at current position
            if (!matched) {
                for (const pattern of patternsToRemove) {
                    const patternLength = pattern.length;
                    
                    // Check if pattern matches at current position
                    const substring = chars.slice(i, i + patternLength).join('');
                    if (substring === pattern) {
                        // Get the character before and after the match
                        const charBefore = i > 0 ? chars[i - 1] : '';
                        const charAfter = i + patternLength < chars.length ? chars[i + patternLength] : '';
                        const patternChar = pattern[0];
                        
                        // Only match if the pattern is not part of a longer sequence of the same character
                        if (charBefore !== patternChar && charAfter !== patternChar) {
                            i += (patternLength - 1);
                            patternsRemovedCount++;
                            matched = true;
                            break;
                        }
                    }
                }
            }

            if (!matched) {
                // Keep all characters that don't match any pattern
                result += currentChar;
            }
        }

        return {
            converted: result,
            singleAsterisks: emojisRemovedCount,
            customPatternsRemoved: patternsRemovedCount
        };
    }

    // Check if a character is an emoji
    function isEmoji(char) {
        const codePoint = char.codePointAt(0);
        
        // Common emoji ranges
        const emojiRanges = [
            [0x1F600, 0x1F64F], // Emoticons
            [0x1F300, 0x1F5FF], // Misc Symbols and Pictographs
            [0x1F680, 0x1F6FF], // Transport and Map
            [0x1F1E0, 0x1F1FF], // Regional indicator symbols
            [0x2600, 0x26FF],   // Misc symbols
            [0x2700, 0x27BF],   // Dingbats
            [0x1F900, 0x1F9FF], // Supplemental Symbols and Pictographs
            [0x1FA00, 0x1FA6F], // Chess Symbols
            [0x1FA70, 0x1FAFF], // Symbols and Pictographs Extended-A
            [0xFE00, 0xFE0F],   // Variation Selectors
        ];
        
        for (const [start, end] of emojiRanges) {
            if (codePoint >= start && codePoint <= end) {
                return true;
            }
        }
        return false;
    }
    
    function resetCopyStatus() {
        copyStatus.style.opacity = '0';
        copyStatus.textContent = '';
    }

    // Initialize
    charCount.textContent = inputText.value.length;

    // ── JARVIS TARGETING CURSOR ──
    (function () {
      const canvas = document.getElementById('jarvis-canvas');
      if (!canvas) return;
      const ctx    = canvas.getContext('2d');

      function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
      resize();
      window.addEventListener('resize', resize);

      // Palette
      const O1 = '#ff5500';
      const O2 = '#ff7733';
      const O3 = 'rgba(255,85,0,0.5)';
      const O4 = 'rgba(255,85,0,0.2)';
      const OT = 'rgba(255,119,51,0.9)';
      const OD = 'rgba(255,85,0,0.35)';

      // State: 'moving' | 'idle' | 'click'
      let mode      = 'moving';
      let mx = -400, my = -400;   // raw mouse
      let cx = -400, cy = -400;   // smoothed
      let moveAngle = 0;          // radians, direction of travel
      let prevMx = -400, prevMy = -400;

      // Timers / transitions
      let idleTimer   = null;
      let modeT       = 0;        // 0-1 transition progress into current mode
      let frameSince  = 0;        // frames since mode changed

      // Angle accumulators (persist across modes for smoothness)
      let rA = 0, rB = 0, rC = 0, rD = 0;

      // MOVING state
      let moveSpeed = 0; // magnitude of movement this frame

      // IDLE state
      let idlePulse = 0, idlePulseDir = 1;
      let hexSpin   = 0;
      let radarAngle = 0;
      let idleDataTimer = 0;
      let idleDataStr   = 'SYS.OK';

      // CLICK state
      let clickX = 0, clickY = 0;
      let clickT = 0;                 // 0-1 playhead
      let clickPlaying = false;
      let clickRipples = [];          // {born, delay}
      let clickDataLines = [];        // scrolling data strings
      const CLICK_DUR = 1400;         // ms total
      let clickStart = 0;
      let postClickTimer = null;

      // Random HUD strings
      const DATA_POOL = [
        'THREAT:NONE','SCAN:ACTIVE','UID:F4A7','RNG:14.2m',
        'VEL:0.0','LOCK:0%','ALT:SFC','SYS:NRM',
        'PWR:94%','TEMP:38C','FREQ:2.4G','CRC:OK',
      ];
      function rndData() { return DATA_POOL[Math.floor(Math.random() * DATA_POOL.length)]; }

      // ─── HELPERS ───────────────────────────────
      function G(color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
      function NG() { ctx.shadowBlur = 0; }

      function drawArc(x, y, r, a0, a1, col, lw) {
        ctx.beginPath(); ctx.arc(x, y, r, a0, a1);
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
      }

      function drawTick(x, y, r, angle, len, col, lw) {
        const c = Math.cos(angle), s = Math.sin(angle);
        ctx.beginPath();
        ctx.moveTo(x + c * r, y + s * r);
        ctx.lineTo(x + c * (r + len), y + s * (r + len));
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
      }

      function drawLine(x1, y1, x2, y2, col, lw) {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
      }

      function drawDiamond(x, y, sz, col) {
        ctx.beginPath();
        ctx.moveTo(x, y - sz); ctx.lineTo(x + sz, y);
        ctx.lineTo(x, y + sz); ctx.lineTo(x - sz, y);
        ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      }

      function drawText(txt, x, y, col, sz, align) {
        ctx.font = `${sz}px "Share Tech Mono",monospace`;
        ctx.fillStyle = col; ctx.textAlign = align || 'left';
        ctx.fillText(txt, x, y);
      }

      function drawBrackets(x, y, r, col, lw, arm) {
        const a = arm || r * 0.4, g = r * 0.1;
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([sx,sy]) => {
          const bx = x + sx*(r+g), by = y + sy*(r+g);
          ctx.beginPath();
          ctx.moveTo(bx - sx*a, by); ctx.lineTo(bx, by); ctx.lineTo(bx, by - sy*a);
          ctx.stroke();
        });
      }

      // Easing
      function easeOut(t) { return 1 - Math.pow(1-t, 3); }
      function easeIn(t)  { return t*t*t; }

      // ═══════════════════════════════════════════
      // MODE: MOVING
      // ═══════════════════════════════════════════
      function drawMoving(x, y, t) {
        const spd   = Math.min(moveSpeed * 0.06, 1);
        const R     = 18 + spd * 4;
        const alpha = Math.min(modeT * 2, 1);

        ctx.save(); ctx.translate(x, y);

        // Outer thin ring — faint, partial
        G(O1, 8);
        drawArc(0,0, R+8, -0.5, 0.5, `rgba(255,85,0,${0.25*alpha})`, 0.8);
        drawArc(0,0, R+8, Math.PI-0.5, Math.PI+0.5, `rgba(255,85,0,${0.25*alpha})`, 0.8);
        NG();

        // 4 corner L-brackets close in
        G(O1, 10);
        drawBrackets(0, 0, R, `rgba(255,85,0,${0.9*alpha})`, 1.4, R*0.35);
        NG();

        // Centre crosshair split lines
        const ch = 7, gap = 4;
        G(O2, 6);
        ctx.strokeStyle = `rgba(255,119,51,${alpha})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-ch-gap, 0); ctx.lineTo(-gap, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo( gap, 0);    ctx.lineTo( ch+gap, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -ch-gap); ctx.lineTo(0, -gap); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0,  gap);    ctx.lineTo(0,  ch+gap); ctx.stroke();
        NG();

        // Directional chevron pointing in movement direction
        if (moveSpeed > 1) {
          ctx.save();
          ctx.rotate(moveAngle + Math.PI/2);
          const cSize = 6 + spd * 4;
          const cDist = R + 10;
          G(O1, 12);
          ctx.beginPath();
          ctx.moveTo(-cSize * 0.6, cDist + cSize);
          ctx.lineTo(0, cDist);
          ctx.lineTo( cSize * 0.6, cDist + cSize);
          ctx.strokeStyle = `rgba(255,119,51,${0.9*alpha})`;
          ctx.lineWidth = 1.8;
          ctx.stroke();
          // second smaller trailing chevron
          const fade = 0.4 * alpha;
          ctx.beginPath();
          ctx.moveTo(-cSize*0.4, cDist + cSize*1.7);
          ctx.lineTo(0, cDist + cSize*0.9);
          ctx.lineTo( cSize*0.4, cDist + cSize*1.7);
          ctx.strokeStyle = `rgba(255,85,0,${fade})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          NG();
          ctx.restore();
        }

        // Centre dot
        G(O2, 14);
        ctx.beginPath(); ctx.arc(0,0,2,0,Math.PI*2);
        ctx.fillStyle = `rgba(255,119,51,${alpha})`; ctx.fill();
        NG();

        // Speed indicator
        if (spd > 0.05) {
          G(O1, 6);
          drawArc(0,0, R-4, -Math.PI/2, -Math.PI/2 + spd*Math.PI*2,
                  `rgba(255,85,0,${0.5*alpha})`, 1.5);
          NG();
        }

        ctx.restore();
      }

      // ═══════════════════════════════════════════
      // MODE: IDLE
      // ═══════════════════════════════════════════
      function drawIdle(x, y, now) {
        const t     = Math.min(modeT, 1);
        const alpha = easeOut(t);

        // Advance idle-specific angles
        rA += 0.008;   rB -= 0.014;   rC += 0.032;   rD += 0.006;
        radarAngle += 0.03;
        hexSpin    += 0.005;
        idlePulse  += 0.025 * idlePulseDir;
        if (idlePulse >= 1) { idlePulse = 1; idlePulseDir = -1; }
        if (idlePulse <= 0) { idlePulse = 0; idlePulseDir = 1; }

        // Data ticker
        idleDataTimer++;
        if (idleDataTimer > 90) { idleDataStr = rndData(); idleDataTimer = 0; }

        const R1 = 52 * alpha;  const R2 = 36 * alpha;
        const R3 = 22 * alpha;  const R4 = 13 * alpha;

        ctx.save(); ctx.translate(x, y);

        // Ambient glow halo
        const grd = ctx.createRadialGradient(0,0,R4,0,0,R1*1.4);
        grd.addColorStop(0,   `rgba(255,85,0,${0.06*alpha})`);
        grd.addColorStop(0.5, `rgba(255,85,0,${0.03*alpha})`);
        grd.addColorStop(1,   'rgba(255,85,0,0)');
        ctx.beginPath(); ctx.arc(0,0,R1*1.4,0,Math.PI*2);
        ctx.fillStyle = grd; ctx.fill();

        // Radar sweep sector
        const sweepSpan = 0.7;
        const rGrd = ctx.createLinearGradient(
          Math.cos(radarAngle)*R1, Math.sin(radarAngle)*R1, 0, 0
        );
        rGrd.addColorStop(0, `rgba(255,85,0,${0.0})`);
        rGrd.addColorStop(0.5, `rgba(255,85,0,${0.15*alpha})`);
        rGrd.addColorStop(1, `rgba(255,85,0,0)`);
        ctx.beginPath();
        ctx.moveTo(0,0);
        ctx.arc(0,0, R1, radarAngle - sweepSpan, radarAngle);
        ctx.closePath();
        ctx.fillStyle = rGrd; ctx.fill();

        // Radar leading edge
        G(O1, 8);
        drawLine(0,0,
          Math.cos(radarAngle)*R1, Math.sin(radarAngle)*R1,
          `rgba(255,119,51,${0.7*alpha})`, 0.8);
        NG();

        // OUTER RING — 6 arcs, slow CW
        ctx.save(); ctx.rotate(rA);
        const GAP6 = 0.22;
        for (let i=0; i<6; i++) {
          const a = i * Math.PI/3;
          G(O1, 10);
          drawArc(0,0,R1, a+GAP6, a+Math.PI/3-GAP6, `rgba(255,85,0,${0.8*alpha})`, 1.2);
          drawTick(0,0,R1-2, a+Math.PI/6, 6, `rgba(255,119,51,${0.7*alpha})`, 1.5);
        }
        NG();
        ctx.restore();

        // OUTER PERIMETER TICKS
        for (let i=0; i<36; i++) {
          const a = (i/36)*Math.PI*2 + rA*0.3;
          const len = i%9===0 ? 5 : i%3===0 ? 3 : 1.5;
          const op  = i%9===0 ? 0.6 : 0.2;
          drawTick(0,0, R1+3, a, len, `rgba(255,85,0,${op*alpha})`, 0.8);
        }

        // MID RING — 4 arcs, fast CCW
        ctx.save(); ctx.rotate(rB);
        const GAP4 = 0.3;
        for (let i=0; i<4; i++) {
          const a = i*Math.PI/2 + Math.PI/4;
          G(O1, 6);
          drawArc(0,0,R2, a+GAP4, a+Math.PI/2-GAP4, `rgba(255,85,0,${0.55*alpha})`, 1);
          drawTick(0,0,R2, a+GAP4-0.05, 4, `rgba(255,119,51,${0.5*alpha})`, 1);
          drawTick(0,0,R2, a+Math.PI/2-GAP4+0.05, 4, `rgba(255,119,51,${0.5*alpha})`, 1);
        }
        NG();
        ctx.restore();

        // INNER RING — 3 arcs, fast CW
        ctx.save(); ctx.rotate(rC);
        for (let i=0; i<3; i++) {
          const a = i * Math.PI*2/3;
          G(O1, 8);
          drawArc(0,0,R3, a+0.3, a+Math.PI*2/3-0.3, `rgba(255,119,51,${0.7*alpha})`, 1.5);
        }
        NG();
        ctx.restore();

        // INNERMOST RING — solid, pulsing
        G(O1, 12 + idlePulse*8);
        drawArc(0,0, R4, 0, Math.PI*2, `rgba(255,85,0,${(0.4+idlePulse*0.4)*alpha})`, 1);
        NG();

        // BRACKETS (sharp, outer)
        G(O1, 12);
        drawBrackets(0, 0, R1*0.82, `rgba(255,85,0,${0.9*alpha})`, 1.6, R1*0.28);
        NG();

        // CROSSHAIR LINES (longer in idle)
        const ch = 16, gap = 6;
        G(O2, 8);
        ctx.strokeStyle = `rgba(255,119,51,${0.6*alpha})`; ctx.lineWidth = 0.8;
        ctx.setLineDash([4,3]);
        ctx.beginPath(); ctx.moveTo(-R1*0.9,0); ctx.lineTo(-gap,0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(gap,0); ctx.lineTo(R1*0.9,0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0,-R1*0.9); ctx.lineTo(0,-gap); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0,gap); ctx.lineTo(0,R1*0.9); ctx.stroke();
        ctx.setLineDash([]);
        NG();

        // HEX NODES — 6 small diamonds orbiting
        ctx.save(); ctx.rotate(hexSpin);
        for (let i=0; i<6; i++) {
          const a   = i * Math.PI/3;
          const hx  = Math.cos(a) * R2*1.05;
          const hy  = Math.sin(a) * R2*1.05;
          const sz  = 2.5 + (i%2)*1;
          G(O2, 10);
          drawDiamond(hx, hy, sz, `rgba(255,119,51,${0.8*alpha})`);
          NG();
        }
        ctx.restore();

        // CENTRE DIAMOND (pulsing)
        G(O2, 16 + idlePulse*10);
        drawDiamond(0, 0, 3.5 + idlePulse*2, `rgba(255,119,51,${alpha})`);
        NG();

        // HUD PANELS
        ctx.textAlign = 'right';
        G(O1, 5);
        drawText('SCANNING',  -R1-8, -12, `rgba(255,85,0,${0.6*alpha})`, 7);
        drawText('MODE:IDLE', -R1-8,  -2, `rgba(255,85,0,${0.5*alpha})`, 7);
        drawText(idleDataStr,  -R1-8,   8, `rgba(255,119,51,${0.7*alpha})`, 7);
        drawText('──────────',-R1-8,  16, OD, 6);
        ctx.textAlign = 'left';
        drawText('JARVIS v4.1', R1+8, -12, `rgba(255,119,51,${0.7*alpha})`, 7);
        drawText('STA:ACTIVE', R1+8,  -2, `rgba(255,85,0,${0.55*alpha})`, 7);
        drawText('PWR:' + Math.round(88+idlePulse*6) + '%', R1+8, 8, `rgba(255,85,0,${0.5*alpha})`, 7);
        drawText('──────────', R1+8, 16, OD, 6);
        ctx.textAlign = 'center';
        drawText('[ STANDBY ]', 0, R1+18, `rgba(255,85,0,${(0.4+idlePulse*0.3)*alpha})`, 7.5);
        NG();

        ctx.restore();
      }

      // ═══════════════════════════════════════════
      // MODE: CLICK — target lock explosion
      // ═══════════════════════════════════════════
      function drawClick(now) {
        if (!clickPlaying) return;

        const elapsed = now - clickStart;
        const raw     = Math.min(elapsed / (CLICK_DUR * 0.65), 1);
        const phase   = raw < (0.3/0.65) ? 0 : 1;
        const pt      = phase === 0 ? raw / (0.3/0.65) : (raw - (0.3/0.65)) / (1 - (0.3/0.65));
        const ep      = easeOut(pt);

        const x = clickX, y = clickY;
        ctx.save(); ctx.translate(x, y);

        if (phase === 0) {
          // RINGS CLOSE IN
          const radii = [80, 55, 30];
          radii.forEach((maxR, i) => {
            const delay = i * 0.15;
            const localT = Math.max(0, Math.min((pt - delay) / (1 - delay), 1));
            const r = maxR * (1 - easeOut(localT)) + 14;
            const op = localT < 0.1 ? localT*10 : 1;
            G(O1, 12);
            drawArc(0,0, r, 0, Math.PI*2, `rgba(255,85,0,${0.7*op})`, 1.5 - i*0.3);
            NG();
            for (let j=0; j<4; j++) {
              drawTick(0,0, r, j*Math.PI/2, 8-i*2, `rgba(255,119,51,${0.8*op})`, 1.5);
            }
          });
          G(O1, 14);
          drawBrackets(0, 0, 30 * (1 - ep*0.35), `rgba(255,119,51,${ep})`, 2, 14);
          NG();
        }

        if (phase === 1) {
          // LOCKED
          const pulse = Math.sin(now * 0.012) * 0.5 + 0.5;

          G(O1, 20 + pulse*10);
          drawArc(0,0, 36, 0, Math.PI*2, `rgba(255,85,0,${0.5+pulse*0.3})`, 1.8);
          NG();

          G(O2, 14);
          drawArc(0,0, 22, 0, Math.PI*2, `rgba(255,119,51,${0.6+pulse*0.2})`, 1.2);
          drawArc(0,0, 12, 0, Math.PI*2, `rgba(255,119,51,${0.4})`, 0.8);
          NG();

          G(O1, 10);
          for (let j=0; j<8; j++) {
            drawTick(0,0, 36, j*Math.PI/4, 10, `rgba(255,119,51,${0.8})`, 1.8);
          }
          NG();

          G(O2, 16);
          drawBrackets(0, 0, 26, O2, 2.2, 12);
          NG();

          G(O2, 20 + pulse*8);
          drawDiamond(0, 0, 4 + pulse*2.5, O2);
          NG();

          // DATA BURST LINES radiating out
          const numLines = 6;
          for (let j=0; j<numLines; j++) {
            const a    = j * Math.PI/3 + pt * 0.5;
            const len  = 40 + j*8;
            const op   = (1-pt) * 0.5;
            G(O1, 5);
            drawLine(0,0, Math.cos(a)*len, Math.sin(a)*len,
                     `rgba(255,85,0,${op})`, 0.6);
            ctx.save();
            ctx.translate(Math.cos(a)*(len+6), Math.sin(a)*(len+6));
            drawText(rndData().slice(0,6), 0, 3, `rgba(255,85,0,${op*0.8})`, 6, 'center');
            ctx.restore();
            NG();
          }

          G(O1, 14 + pulse*8);
          drawText('[ TARGET LOCKED ]', 0, 52, `rgba(255,119,51,${0.7+pulse*0.3})`, 8, 'center');
          drawText('IMPACT CONFIRMED', 0, 63, `rgba(255,85,0,${0.5*ep})`, 7, 'center');
          NG();
        }

        ctx.restore();
      }

      // ─────────────────────────────────────────
      // MAIN LOOP
      // ─────────────────────────────────────────
      function loop(now) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Smooth cursor to mouse
        const prevCx = cx, prevCy = cy;
        cx += (mx - cx) * 0.15;
        cy += (my - cy) * 0.15;
        moveSpeed = Math.hypot(cx - prevCx, cy - prevCy);

        // Mode transition
        modeT = Math.min(modeT + 0.04, 1);

        // Always advance shared angle accumulators
        rA += 0.008; rB -= 0.014; rC += 0.032; rD += 0.006;

        if (mode === 'moving' && cx > -200) {
          drawMoving(cx, cy, now);
        } else if (mode === 'idle' && cx > -200) {
          drawIdle(cx, cy, now);
        }

        // Click animation draws on top
        if (clickPlaying) drawClick(now);

        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);

      // ─────────────────────────────────────────
      // EVENTS
      // ─────────────────────────────────────────
      function setMode(m) {
        if (mode !== m) { mode = m; modeT = 0; }
      }

      function scheduleIdle() {
        clearTimeout(idleTimer);
        idleTimer = setTimeout(function() { setMode('idle'); }, 700);
      }

      document.addEventListener('mousemove', function(e) {
        prevMx = mx; prevMy = my;
        mx = e.clientX; my = e.clientY;
        const dx = mx - prevMx, dy = my - prevMy;
        if (Math.abs(dx) + Math.abs(dy) > 1) moveAngle = Math.atan2(dy, dx);
        // Dismiss click lock the moment the cursor moves
        if (clickPlaying) {
          clickPlaying = false;
          modeT = 0;
        }
        if (mode === 'idle') setMode('moving');
        scheduleIdle();
      });

      document.addEventListener('mousedown', function(e) {
        clearTimeout(idleTimer);
        clickX = e.clientX; clickY = e.clientY;
        clickStart   = performance.now();
        clickPlaying = true;
        if (mode === 'idle') setMode('moving');
      });

      document.addEventListener('mouseup', function() {
        // Only schedule idle if not in a held click lock
        if (!clickPlaying) scheduleIdle();
      });

    })();
});