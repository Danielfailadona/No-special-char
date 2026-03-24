// ============================================
// NEXUS — React App (Plain JS, no JSX compilation needed)
// Works with React CDN directly
// ============================================

const { useState, useEffect, useCallback, useRef } = React;

// ============================================
// UTILITY FUNCTIONS
// ============================================

function isEmoji(char) {
  const codePoint = char.codePointAt(0);
  const emojiRanges = [
    [0x1F600, 0x1F64F],
    [0x1F300, 0x1F5FF],
    [0x1F680, 0x1F6FF],
    [0x1F1E0, 0x1F1FF],
    [0x2600, 0x26FF],
    [0x2700, 0x27BF],
    [0x1F900, 0x1F9FF],
    [0x1FA00, 0x1FA6F],
    [0x1FA70, 0x1FAFF],
    [0xFE00, 0xFE0F],
  ];
  for (const [start, end] of emojiRanges) {
    if (codePoint >= start && codePoint <= end) return true;
  }
  return false;
}

function processText(text, patternsToRemove, removeEmojis) {
  let result = '';
  let patternsRemovedCount = 0;
  let emojisRemovedCount = 0;
  patternsToRemove.sort((a, b) => b.length - a.length);
  const chars = Array.from(text);

  for (let i = 0; i < chars.length; i++) {
    let matched = false;
    const currentChar = chars[i];

    if (removeEmojis && isEmoji(currentChar)) {
      emojisRemovedCount++;
      matched = true;
    }

    if (!matched) {
      for (const pattern of patternsToRemove) {
        const patternLength = pattern.length;
        const substring = chars.slice(i, i + patternLength).join('');
        if (substring === pattern) {
          const charBefore = i > 0 ? chars[i - 1] : '';
          const charAfter = i + patternLength < chars.length ? chars[i + patternLength] : '';
          const patternChar = pattern[0];
          if (charBefore !== patternChar && charAfter !== patternChar) {
            i += patternLength - 1;
            patternsRemovedCount++;
            matched = true;
            break;
          }
        }
      }
    }

    if (!matched) result += currentChar;
  }

  return {
    converted: result,
    singleAsterisks: emojisRemovedCount,
    customPatternsRemoved: patternsRemovedCount,
  };
}

// ============================================
// COMPONENTS (using React.createElement)
// ============================================

// Ticker Component
function Ticker() {
  const tickerItems = [
    { name: 'NXS', value: '4,821.50', change: '+3.2%', up: true },
    { name: 'LATENCY', value: '0.8ms', change: 'OPTIMAL', up: true },
    { name: 'NODES_ACTIVE', value: '10,247', change: '+142', up: true },
    { name: 'UPTIME', value: '99.97%', change: 'STABLE', up: true },
    { name: 'THROUGHPUT', value: '48.2 GB/s', change: '-1.1%', up: false },
    { name: 'THREAT_LVL', value: 'MINIMAL', change: 'SECURED', up: true },
  ];

  const allItems = [...tickerItems, ...tickerItems];

  return React.createElement('div', { className: 'ticker' },
    React.createElement('div', { className: 'ticker-inner' },
      ...allItems.map((item, idx) =>
        React.createElement('span', { className: 'ticker-item', key: idx },
          React.createElement('span', { className: 't-name' }, item.name), ' ', item.value,
          React.createElement('span', { className: item.up ? 't-up' : 't-down' },
            item.up ? '▲' : '▼', ' ', item.change
          ),
          React.createElement('span', { className: 'ticker-sep' }, '|')
        )
      )
    )
  );
}

// TabNavigation Component
function TabNavigation({ activeTab, onTabChange, badgeCount, fancyCursor, setFancyCursor }) {
  const tabs = [
    { id: 'converter', icon: 'fa-keyboard', label: 'Converter' },
    { id: 'conversion-rules', icon: 'fa-exchange-alt', label: 'Conversion Rules' },
    { id: 'debug', icon: 'fa-bug', label: 'Debug Log', badge: true },
  ];

  return React.createElement('div', { className: 'tab-navigation' },
    // Fancy Cursor Toggle
    React.createElement('div', { className: 'nav-toggle' },
      React.createElement('label', { className: 'toggle-label' },
        React.createElement('input', {
          type: 'checkbox',
          checked: fancyCursor,
          onChange: (e) => setFancyCursor(e.target.checked)
        }),
        React.createElement('span', { className: 'toggle-switch' }),
        React.createElement('span', { className: 'toggle-text' },
          React.createElement('i', { className: 'fas fa-mouse-pointer' }), ' Fancy Cursor'
        )
      )
    ),
    // Tab Buttons
    ...tabs.map((tab) =>
      React.createElement('button', {
        key: tab.id,
        className: `tab-btn ${activeTab === tab.id ? 'active' : ''}`,
        'data-tab': tab.id,
        onClick: () => onTabChange(tab.id)
      },
        React.createElement('i', { className: `fas ${tab.icon}` }), ' ', tab.label,
        tab.badge && React.createElement('span', { className: 'debug-badge', id: 'debugBadge' }, badgeCount || 0)
      )
    )
  );
}

// Header Component
function Header() {
  return React.createElement('header', null,
    React.createElement('h1', null,
      React.createElement('i', { className: 'fas fa-asterisk' }), ' Asterisk Converter'
    ),
    React.createElement('p', { className: 'subtitle' }, 'Remove any patterns you specify with one click!')
  );
}

// InputSection Component
function InputSection({ inputText, setInputText, charCount, onExample, onClear }) {
  const examples = [
    { id: 'example1', label: 'Example 1' },
    { id: 'example2', label: 'Example 2' },
  ];

  const exampleTexts = {
    example1: `This *is* a **test** with ***multiple*** asterisks. **Bold text** disappears but *italic* becomes •bullet•. * Item 1 ** Item 2 (will be removed) *** Item 3 (will be removed) * Item 4 Formatting *is* preserved.`,
    example2: `Test # ## ### ####\nTest * ** *** ****`,
  };

  const handleExample = (exampleId) => {
    const text = exampleTexts[exampleId];
    setInputText(text);
    onExample(text);
  };

  return React.createElement('div', { className: 'input-section' },
    React.createElement('div', { className: 'section-header' },
      React.createElement('h2', null,
        React.createElement('i', { className: 'fas fa-keyboard' }), ' Input Text'
      ),
      React.createElement('div', { className: 'examples' },
        ...examples.map((ex) =>
          React.createElement('button', {
            key: ex.id,
            type: 'button',
            className: 'example-btn',
            'data-example': ex.id,
            onClick: () => handleExample(ex.id)
          }, ex.label)
        ),
        React.createElement('button', {
          type: 'button',
          className: 'clear-btn',
          onClick: onClear
        },
          React.createElement('i', { className: 'fas fa-broom' }), ' Clear'
        )
      )
    ),
    React.createElement('textarea', {
      id: 'inputText',
      placeholder: 'Paste your text here...\nExample: This *is* a **test** with ***multiple*** asterisks.',
      rows: '10',
      value: inputText,
      onChange: (e) => setInputText(e.target.value)
    }),
    React.createElement('div', { className: 'char-count' },
      React.createElement('span', { id: 'charCount' }, charCount), ' characters'
    )
  );
}

// PatternsSection Component
function PatternsSection({ patterns, setPatterns, removeEmojis, setRemoveEmojis, onReset }) {
  // Local state for input field to allow free typing
  const [inputValue, setInputValue] = React.useState('');

  // Helper to display patterns with visible spaces
  const displayPatterns = patterns.map(p => {
    if (p === ' ') return '[space]';  // Single space
    if (/^ +$/.test(p)) return `[${p.length} spaces]`;  // Multiple spaces
    return p;
  }).join(', ');

  // Update local state when patterns prop changes
  React.useEffect(() => {
    setInputValue(displayPatterns);
  }, [displayPatterns]);

  return React.createElement('div', { className: 'patterns-section' },
    React.createElement('div', { className: 'section-header' },
      React.createElement('h2', null,
        React.createElement('i', { className: 'fas fa-sliders-h' }), ' Patterns to Remove'
      ),
      React.createElement('button', {
        type: 'button',
        className: 'reset-patterns-btn',
        onClick: onReset,
        title: 'Reset to default patterns'
      },
        React.createElement('i', { className: 'fas fa-undo' }), ' Reset'
      )
    ),
    React.createElement('input', {
      type: 'text',
      id: 'patternsInput',
      placeholder: 'Enter patterns separated by commas (e.g., *, **, #, [space])',
      value: inputValue,
      onChange: (e) => {
        const newValue = e.target.value;
        setInputValue(newValue);
        
        // Split by comma
        const rawPatterns = newValue.split(',');
        // Process each pattern
        const processedPatterns = rawPatterns.map(p => {
          // Check for [space] notation
          if (p.trim().toLowerCase() === '[space]') {
            return ' ';
          }
          // Check for [N spaces] notation
          const multiSpaceMatch = p.trim().toLowerCase().match(/^\[(\d+)\s+spaces\]$/);
          if (multiSpaceMatch) {
            return ' '.repeat(parseInt(multiSpaceMatch[1], 10));
          }
          // Regular pattern - trim whitespace
          return p.trim();
        }).filter(p => p.length > 0); // Remove empty strings
        setPatterns(processedPatterns);
        console.log('Patterns updated:', processedPatterns);
      }
    }),
    React.createElement('div', { className: 'toggle-container' },
      React.createElement('label', { className: 'toggle-label' },
        React.createElement('input', {
          type: 'checkbox',
          id: 'removeEmojiToggle',
          checked: removeEmojis,
          onChange: (e) => setRemoveEmojis(e.target.checked)
        }),
        React.createElement('span', { className: 'toggle-switch' }),
        React.createElement('span', { className: 'toggle-text' },
          React.createElement('i', { className: 'far fa-smile' }), ' Remove Emojis'
        )
      )
    )
  );
}

// OutputSection Component
function OutputSection({ output, stats, onCopy, canCopy }) {
  return React.createElement('div', { className: 'output-section' },
    React.createElement('div', { className: 'section-header' },
      React.createElement('h2', null,
        React.createElement('i', { className: 'fas fa-check-circle' }), ' Converted Text'
      ),
      React.createElement('div', { className: 'copy-controls' },
        React.createElement('button', {
          id: 'copyBtn',
          className: 'copy-btn',
          disabled: !canCopy,
          onClick: onCopy
        },
          React.createElement('i', { className: 'far fa-copy' }), ' Copy'
        ),
        React.createElement('span', { id: 'copyStatus', className: 'copy-status' })
      )
    ),
    React.createElement('div', {
      id: 'outputText',
      className: 'output-text',
      contentEditable: 'false'
    },
      output
        ? output
        : React.createElement('div', { className: 'placeholder' }, 'Converted text will appear here...')
    ),
    React.createElement('div', { className: 'stats' },
      React.createElement('div', { className: 'stat' },
        React.createElement('i', { className: 'fas fa-asterisk single' }),
        React.createElement('span', { id: 'singleCount' }, stats.emojis), ' emojis removed'
      ),
      React.createElement('div', { className: 'stat' },
        React.createElement('i', { className: 'fas fa-asterisk double' }),
        React.createElement('span', { id: 'doubleCount' }, stats.patterns), ' patterns removed'
      ),
      React.createElement('div', { className: 'stat' },
        React.createElement('i', { className: 'fas fa-file-alt' }),
        React.createElement('span', { id: 'outputCharCount' }, stats.characters), ' characters'
      )
    )
  );
}

// ConversionRulesTab Component
function ConversionRulesTab({ rules, setRules, onSave, onReset }) {
  const [localRules, setLocalRules] = useState(rules);

  const addRule = () => {
    setLocalRules([...localRules, { from: '', to: '' }]);
  };

  const updateRule = (index, field, value) => {
    const newRules = [...localRules];
    newRules[index][field] = value;
    setLocalRules(newRules);
  };

  const removeRule = (index) => {
    const newRules = localRules.filter((_, i) => i !== index);
    setLocalRules(newRules);
  };

  const handleSave = () => {
    const filteredRules = localRules.filter(r => r.from);
    setRules(filteredRules);
    onSave(filteredRules);
  };

  useEffect(() => {
    setLocalRules(rules);
  }, [rules]);

  return React.createElement('div', {
    className: 'conversion-rules-content active',
    id: 'conversionRulesTab'
  },
    React.createElement('div', { className: 'conversion-rules-section' },
      React.createElement('div', { className: 'section-header' },
        React.createElement('h2', null,
          React.createElement('i', { className: 'fas fa-exchange-alt' }), ' Conversion Rules'
        ),
        React.createElement('button', {
          type: 'button',
          className: 'add-rule-btn',
          id: 'addRuleBtn',
          onClick: addRule
        },
          React.createElement('i', { className: 'fas fa-plus' }), ' Add New Rule'
        )
      ),
      React.createElement('p', { className: 'conversion-hint' },
        'Define custom conversion rules. Each rule specifies what pattern to convert and what to convert it to.'
      ),
      React.createElement('div', {
        id: 'conversionRulesContainer',
        className: 'conversion-rules-container'
      },
        ...localRules.map((rule, index) =>
          React.createElement('div', {
            key: index,
            className: 'conversion-rule',
            'data-rule-id': index
          },
            React.createElement('span', { className: 'rule-label' }, 'Convert:'),
            React.createElement('input', {
              type: 'text',
              className: 'rule-from',
              placeholder: 'Pattern to find (e.g., *)',
              value: rule.from,
              onChange: (e) => updateRule(index, 'from', e.target.value)
            }),
            React.createElement('span', { className: 'arrow-separator' },
              React.createElement('i', { className: 'fas fa-arrow-right' })
            ),
            React.createElement('input', {
              type: 'text',
              className: 'rule-to',
              placeholder: 'Replace with (e.g., •)',
              value: rule.to,
              onChange: (e) => updateRule(index, 'to', e.target.value)
            }),
            React.createElement('button', {
              type: 'button',
              className: 'remove-rule-btn',
              title: 'Remove rule',
              onClick: () => removeRule(index)
            },
              React.createElement('i', { className: 'fas fa-trash' })
            )
          )
        )
      ),
      React.createElement('div', { className: 'rules-actions' },
        React.createElement('button', {
          type: 'button',
          className: 'save-rules-btn',
          id: 'saveRulesBtn',
          onClick: handleSave
        },
          React.createElement('i', { className: 'fas fa-save' }), ' Save Rules'
        ),
        React.createElement('button', {
          type: 'button',
          className: 'reset-rules-btn',
          id: 'resetRulesBtn',
          onClick: onReset
        },
          React.createElement('i', { className: 'fas fa-undo' }), ' Reset to Default'
        )
      )
    )
  );
}

// DebugTab Component
function DebugTab({ logs, onClear, onCopy }) {
  const debugLogRef = useRef(null);

  useEffect(() => {
    if (debugLogRef.current) {
      debugLogRef.current.scrollTop = debugLogRef.current.scrollHeight;
    }
  }, [logs]);

  return React.createElement('div', {
    className: 'debug-content active',
    id: 'debugTab'
  },
    React.createElement('div', { className: 'debug-section' },
      React.createElement('div', { className: 'section-header' },
        React.createElement('h2', null,
          React.createElement('i', { className: 'fas fa-bug' }), ' Debug Log'
        ),
        React.createElement('div', { className: 'debug-controls' },
          React.createElement('button', {
            type: 'button',
            className: 'copy-debug-btn',
            id: 'copyDebugBtn',
            onClick: onCopy
          },
            React.createElement('i', { className: 'fas fa-copy' }), ' Copy Log'
          ),
          React.createElement('button', {
            type: 'button',
            className: 'clear-debug-btn',
            id: 'clearDebugBtn',
            onClick: onClear
          },
            React.createElement('i', { className: 'fas fa-trash' }), ' Clear Log'
          )
        )
      ),
      React.createElement('div', {
        id: 'debugLog',
        className: 'debug-log',
        ref: debugLogRef
      },
        ...logs.map((log, index) =>
          React.createElement('div', {
            key: index,
            className: `log-entry ${log.type}`
          },
            `[${log.timestamp}] ${log.message}`
          )
        )
      )
    )
  );
}

// Footer Component
function Footer() {
  return React.createElement('footer', null,
    React.createElement('p', null,
      'Made with ',
      React.createElement('i', { className: 'fas fa-heart' }),
      ' | Press Convert then Copy with one click!'
    )
  );
}

// HiddenExamples Component
function HiddenExamples() {
  return React.createElement(React.Fragment, null,
    React.createElement('div', { id: 'example1', style: { display: 'none' } },
      'This *is* a **test** with ***multiple*** asterisks. **Bold text** disappears but *italic* becomes •bullet•. * Item 1 ** Item 2 (will be removed) *** Item 3 (will be removed) * Item 4 Formatting *is* preserved.'
    ),
    React.createElement('div', { id: 'example2', style: { display: 'none' } },
      'Test # ## ### ####',
      React.createElement('br'),
      'Test * ** *** ****'
    )
  );
}

// ============================================
// MAIN APP COMPONENT
// ============================================

function App() {
  const [activeTab, setActiveTab] = useState('converter');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  // Include space patterns by default: single, double, and triple spaces
  const [patterns, setPatterns] = useState([' ', '  ', '   ', '*', '**', '***', '#', '##', '###', '####']);
  const [removeEmojis, setRemoveEmojis] = useState(false);
  const [stats, setStats] = useState({ emojis: 0, patterns: 0, characters: 0 });
  const [canCopy, setCanCopy] = useState(false);
  const [debugLogs, setDebugLogs] = useState([]);
  const [debugCount, setDebugCount] = useState(0);
  const [conversionRules, setConversionRules] = useState([]);
  const [fancyCursor, setFancyCursor] = useState(true);

  const defaultRules = [
    { from: ' ', to: '' },
    { from: '  ', to: '' },
    { from: '   ', to: '' },
    { from: '*', to: '•' },
    { from: '**', to: '' },
    { from: '***', to: '' },
    { from: '#', to: '' },
    { from: '##', to: '' },
    { from: '###', to: '' },
  ];

  const addDebugLog = useCallback((message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setDebugLogs((prev) => [...prev, { timestamp, message, type }]);
    setDebugCount((prev) => prev + 1);
    console.log(`[${type.toUpperCase()}] [${timestamp}] ${message}`);
  }, []);

  useEffect(() => {
    addDebugLog('Page loaded, DOM ready', 'info');
    setConversionRules(defaultRules);
  }, []);

  // Toggle fancy cursor visibility
  useEffect(() => {
    const canvas = document.getElementById('jarvis-canvas');
    if (canvas) {
      canvas.style.display = fancyCursor ? 'block' : 'none';
    }
    // Also toggle body cursor style
    document.body.style.cursor = fancyCursor ? 'none' : 'auto';
    addDebugLog(`Fancy cursor ${fancyCursor ? 'enabled' : 'disabled'}`, 'info');
  }, [fancyCursor]);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
    if (tab === 'debug') {
      setDebugCount(0);
    }
  }, []);

  const handleExample = useCallback((text) => {
    addDebugLog(`Example loaded: ${text.substring(0, 50)}...`, 'info');
  }, [addDebugLog]);

  const handleClear = useCallback(() => {
    setInputText('');
    setOutputText('');
    setStats({ emojis: 0, patterns: 0, characters: 0 });
    setCanCopy(false);
    addDebugLog('Input cleared', 'info');
  }, [addDebugLog]);

  const handleConvert = useCallback(() => {
    addDebugLog('=== CONVERT BUTTON CLICKED ===', 'info');
    addDebugLog(`Input text length = ${inputText.length}`, 'info');

    if (!inputText.trim()) {
      addDebugLog('WARNING: Input text is empty', 'warning');
      setOutputText('Please enter some text first...');
      setCanCopy(false);
      return;
    }

    addDebugLog(`Custom patterns: [${patterns.join(', ')}]`, 'info');
    addDebugLog(`Remove emojis toggle = ${removeEmojis}`, 'info');

    const result = processText(inputText, [...patterns], removeEmojis);

    addDebugLog(`Processing complete. Converted length = ${result.converted.length}`, 'success');
    addDebugLog(`Stats - Emojis removed: ${result.singleAsterisks}, Patterns removed: ${result.customPatternsRemoved}`, 'info');

    setOutputText(result.converted);
    setStats({
      emojis: result.singleAsterisks,
      patterns: result.customPatternsRemoved,
      characters: result.converted.length,
    });
    setCanCopy(true);
    addDebugLog('=== CONVERT PROCESS FINISHED ===', 'info');
  }, [inputText, patterns, removeEmojis, addDebugLog]);

  const handleCopy = useCallback(() => {
    addDebugLog('=== COPY BUTTON CLICKED ===', 'info');

    if (!outputText) {
      addDebugLog('ERROR: No text to copy', 'error');
      return;
    }

    const textArea = document.createElement('textarea');
    textArea.value = outputText;
    document.body.appendChild(textArea);
    textArea.select();

    try {
      const successful = document.execCommand('copy');
      if (successful) {
        const copyStatus = document.getElementById('copyStatus');
        const copyBtn = document.getElementById('copyBtn');
        if (copyStatus) {
          copyStatus.textContent = 'Copied!';
          copyStatus.style.opacity = '1';
          copyStatus.style.color = '#28a745';
        }
        if (copyBtn) {
          const originalHTML = copyBtn.innerHTML;
          copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
          copyBtn.style.background = '#28a745';
          setTimeout(() => {
            copyStatus.style.opacity = '0';
            copyBtn.innerHTML = originalHTML;
            copyBtn.style.background = '';
          }, 2000);
        }
        addDebugLog('Copy successful', 'success');
      } else {
        addDebugLog('Copy failed', 'error');
      }
    } catch (err) {
      addDebugLog(`Copy error: ${err.message}`, 'error');
    }

    document.body.removeChild(textArea);
  }, [outputText, addDebugLog]);

  const handleSaveRules = useCallback((rules) => {
    const patternsString = rules.map((r) => r.from).join(', ');
    setPatterns(rules.map((r) => r.from));
    addDebugLog(`Saved ${rules.length} conversion rules`, 'success');
    addDebugLog(`Patterns: [${patternsString || 'none'}]`, 'info');
  }, [addDebugLog]);

  const handleResetRules = useCallback(() => {
    setConversionRules(defaultRules);
    setPatterns(['*', '**', '***', '#', '##', '###', '####']);
    addDebugLog('Rules reset to default', 'info');
  }, [addDebugLog]);

  const handleClearDebug = useCallback(() => {
    setDebugLogs([]);
    setDebugCount(0);
    addDebugLog('Debug log cleared', 'info');
  }, [addDebugLog]);

  const handleCopyDebug = useCallback(() => {
    const logText = debugLogs.map((log) => `[${log.timestamp}] ${log.message}`).join('\n');
    if (!logText.trim()) {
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
        addDebugLog('Debug log copied to clipboard', 'success');
      }
    } catch (err) {
      addDebugLog(`Failed to copy: ${err.message}`, 'error');
    }

    document.body.removeChild(textArea);
  }, [debugLogs, addDebugLog]);

  const handleResetPatterns = useCallback(() => {
    // Include space patterns: single, double, and triple spaces
    setPatterns([' ', '  ', '   ', '*', '**', '***', '#', '##', '###', '####']);
    addDebugLog('Patterns reset to default', 'info');
  }, [addDebugLog]);

  return React.createElement('div', { className: 'container' },
    React.createElement(TabNavigation, {
      activeTab: activeTab,
      onTabChange: handleTabChange,
      badgeCount: debugCount,
      fancyCursor: fancyCursor,
      setFancyCursor: setFancyCursor
    }),
    React.createElement(Header, null),

    activeTab === 'converter' && React.createElement(React.Fragment, null,
      React.createElement('div', { className: 'converter-box active' },
        React.createElement(InputSection, {
          inputText: inputText,
          setInputText: setInputText,
          charCount: inputText.length,
          onExample: handleExample,
          onClear: handleClear
        }),
        React.createElement(Ticker, null),
        React.createElement(PatternsSection, {
          patterns: patterns,
          setPatterns: setPatterns,
          removeEmojis: removeEmojis,
          setRemoveEmojis: setRemoveEmojis,
          onReset: handleResetPatterns
        }),
        React.createElement('div', { className: 'controls' },
          React.createElement('button', {
            id: 'convertBtn',
            className: 'convert-btn',
            onClick: handleConvert
          },
            React.createElement('i', { className: 'fas fa-sync-alt' }), ' Convert Text'
          ),
          React.createElement('div', { className: 'arrow' },
            React.createElement('i', { className: 'fas fa-arrow-down' })
          )
        ),
        React.createElement(OutputSection, {
          output: outputText,
          stats: stats,
          onCopy: handleCopy,
          canCopy: canCopy
        })
      ),
      React.createElement(Footer, null)
    ),

    activeTab === 'conversion-rules' && React.createElement(ConversionRulesTab, {
      rules: conversionRules,
      setRules: setConversionRules,
      onSave: handleSaveRules,
      onReset: handleResetRules
    }),

    activeTab === 'debug' && React.createElement(DebugTab, {
      logs: debugLogs,
      onClear: handleClearDebug,
      onCopy: handleCopyDebug
    }),

    React.createElement(HiddenExamples, null)
  );
}

// ============================================
// RENDER APP (React 18)
// ============================================

function renderApp() {
  const root = document.getElementById('react-root');
  if (root) {
    const reactRoot = ReactDOM.createRoot(root);
    reactRoot.render(React.createElement(App));
  } else {
    console.error('React root element not found. Make sure <div id="react-root"></div> exists in your HTML.');
  }
}

// Auto-render when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderApp);
} else {
  renderApp();
}

// Export for external use
window.NexusReact = {
  App,
  Ticker,
  processText,
  isEmoji,
};
