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

    const defaultPatterns = ['*', '**', '***', '#', '##', '###', '####'];
    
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
        const text = inputText.value;
        if (!text.trim()) {
            outputText.innerHTML = '<div class="placeholder">Please enter some text first...</div>';
            copyBtn.disabled = true;
            resetCopyStatus();
            return;
        }

        // Get custom patterns from input
        const customPatterns = patternsInput.value.split(',').map(p => p.trim()).filter(p => p.length > 0);
        
        // Check if emoji removal is enabled
        const removeEmojis = removeEmojiToggle.checked;

        // Process the text
        const result = processText(text, customPatterns, removeEmojis);

        // Display results
        outputText.textContent = result.converted;
        singleCount.textContent = result.singleAsterisks;
        doubleCount.textContent = result.customPatternsRemoved;
        outputCharCount.textContent = result.converted.length;

        // Enable copy button
        copyBtn.disabled = false;
        resetCopyStatus();
    });
    
    // Copy button
    copyBtn.addEventListener('click', function() {
        if (this.disabled) return;
        
        const textToCopy = outputText.textContent;
        
        // Use modern Clipboard API
        navigator.clipboard.writeText(textToCopy).then(() => {
            copyStatus.textContent = 'Copied!';
            copyStatus.style.opacity = '1';
            copyStatus.style.color = '#28a745';
            
            // Change button temporarily
            const originalHTML = this.innerHTML;
            this.innerHTML = '<i class="fas fa-check"></i> Copied!';
            this.style.background = '#218838';
            
            setTimeout(() => {
                copyStatus.style.opacity = '0';
                this.innerHTML = originalHTML;
                this.style.background = '';
            }, 2000);
            
        }).catch(err => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = textToCopy;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            copyStatus.textContent = 'Copied (fallback)!';
            copyStatus.style.opacity = '1';
            copyStatus.style.color = '#ffc107';
            
            setTimeout(() => {
                copyStatus.style.opacity = '0';
            }, 2000);
        });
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
});