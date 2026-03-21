// ============================================
// NEXUS — React Components
// Drop-in replacement for vanilla JS
// Usage: Add class names to HTML, React handles the rest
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
// COMPONENT: Ticker
// Usage: <div class="ticker"></div>
// ============================================

function Ticker() {
  const tickerItems = [
    { name: 'NXS', value: '4,821.50', change: '+3.2%', up: true },
    { name: 'LATENCY', value: '0.8ms', change: 'OPTIMAL', up: true },
    { name: 'NODES_ACTIVE', value: '10,247', change: '+142', up: true },
    { name: 'UPTIME', value: '99.97%', change: 'STABLE', up: true },
    { name: 'THROUGHPUT', value: '48.2 GB/s', change: '-1.1%', up: false },
    { name: 'THREAT_LVL', value: 'MINIMAL', change: 'SECURED', up: true },
  ];

  return (
    <div className="ticker">
      <div className="ticker-inner">
        {[...tickerItems, ...tickerItems].map((item, idx) => (
          <span className="ticker-item" key={idx}>
            <span className="t-name">{item.name}</span> {item.value}
            <span className={item.up ? 't-up' : 't-down'}>
              {item.up ? '▲' : '▼'} {item.change}
            </span>
            <span className="ticker-sep">|</span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ============================================
// COMPONENT: TabNavigation
// Usage: <div class="tab-navigation"></div>
// ============================================

function TabNavigation({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'converter', icon: 'fa-keyboard', label: 'Converter' },
    { id: 'conversion-rules', icon: 'fa-exchange-alt', label: 'Conversion Rules' },
    { id: 'debug', icon: 'fa-bug', label: 'Debug Log', badge: true },
  ];

  return (
    <div className="tab-navigation">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
          data-tab={tab.id}
          onClick={() => onTabChange(tab.id)}
        >
          <i className={`fas ${tab.icon}`}></i> {tab.label}
          {tab.badge && <span className="debug-badge" id="debugBadge">{onTabChange.badgeCount || 0}</span>}
        </button>
      ))}
    </div>
  );
}

// ============================================
// COMPONENT: Header
// Usage: <header></header>
// ============================================

function Header() {
  return (
    <header>
      <h1><i className="fas fa-asterisk"></i> Asterisk Converter</h1>
      <p className="subtitle">Remove any patterns you specify with one click!</p>
    </header>
  );
}

// ============================================
// COMPONENT: InputSection
// Usage: <div class="input-section"></div>
// ============================================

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

  return (
    <div className="input-section">
      <div className="section-header">
        <h2><i className="fas fa-keyboard"></i> Input Text</h2>
        <div className="examples">
          {examples.map((ex) => (
            <button
              key={ex.id}
              type="button"
              className="example-btn"
              data-example={ex.id}
              onClick={() => handleExample(ex.id)}
            >
              {ex.label}
            </button>
          ))}
          <button type="button" className="clear-btn" onClick={onClear}>
            <i className="fas fa-broom"></i> Clear
          </button>
        </div>
      </div>
      <textarea
        id="inputText"
        placeholder="Paste your text here...&#10;Example: This *is* a **test** with ***multiple*** asterisks."
        rows="10"
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
      />
      <div className="char-count">
        <span id="charCount">{charCount}</span> characters
      </div>
    </div>
  );
}

// ============================================
// COMPONENT: PatternsSection
// Usage: <div class="patterns-section"></div>
// ============================================

function PatternsSection({ patterns, setPatterns, removeEmojis, setRemoveEmojis, onReset }) {
  return (
    <div className="patterns-section">
      <div className="section-header">
        <h2><i className="fas fa-sliders-h"></i> Patterns to Remove</h2>
        <button type="button" className="reset-patterns-btn" onClick={onReset} title="Reset to default patterns">
          <i className="fas fa-undo"></i> Reset
        </button>
      </div>
      <input
        type="text"
        id="patternsInput"
        placeholder="Enter patterns separated by commas"
        value={patterns.join(', ')}
        onChange={(e) => setPatterns(e.target.value.split(',').map(p => p.trim()).filter(p => p.length > 0))}
      />
      <div className="toggle-container">
        <label className="toggle-label">
          <input
            type="checkbox"
            id="removeEmojiToggle"
            checked={removeEmojis}
            onChange={(e) => setRemoveEmojis(e.target.checked)}
          />
          <span className="toggle-switch"></span>
          <span className="toggle-text">
            <i className="far fa-smile"></i> Remove Emojis
          </span>
        </label>
      </div>
    </div>
  );
}

// ============================================
// COMPONENT: OutputSection
// Usage: <div class="output-section"></div>
// ============================================

function OutputSection({ output, stats, onCopy, canCopy }) {
  return (
    <div className="output-section">
      <div className="section-header">
        <h2><i className="fas fa-check-circle"></i> Converted Text</h2>
        <div className="copy-controls">
          <button id="copyBtn" className="copy-btn" disabled={!canCopy} onClick={onCopy}>
            <i className="far fa-copy"></i> Copy
          </button>
          <span id="copyStatus" className="copy-status"></span>
        </div>
      </div>
      <div id="outputText" className="output-text" contentEditable="false">
        {output || <div className="placeholder">Converted text will appear here...</div>}
      </div>
      <div className="stats">
        <div className="stat">
          <i className="fas fa-asterisk single"></i>
          <span id="singleCount">{stats.emojis}</span> emojis removed
        </div>
        <div className="stat">
          <i className="fas fa-asterisk double"></i>
          <span id="doubleCount">{stats.patterns}</span> patterns removed
        </div>
        <div className="stat">
          <i className="fas fa-file-alt"></i>
          <span id="outputCharCount">{stats.characters}</span> characters
        </div>
      </div>
    </div>
  );
}

// ============================================
// COMPONENT: ConversionRulesTab
// Usage: <div class="conversion-rules-content"></div>
// ============================================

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

  return (
    <div className="conversion-rules-content active" id="conversionRulesTab">
      <div className="conversion-rules-section">
        <div className="section-header">
          <h2><i className="fas fa-exchange-alt"></i> Conversion Rules</h2>
          <button type="button" className="add-rule-btn" id="addRuleBtn" onClick={addRule}>
            <i className="fas fa-plus"></i> Add New Rule
          </button>
        </div>
        <p className="conversion-hint">
          Define custom conversion rules. Each rule specifies what pattern to convert and what to convert it to.
        </p>
        <div id="conversionRulesContainer" className="conversion-rules-container">
          {localRules.map((rule, index) => (
            <div key={index} className="conversion-rule" data-rule-id={index}>
              <span className="rule-label">Convert:</span>
              <input
                type="text"
                className="rule-from"
                placeholder="Pattern to find (e.g., *)"
                value={rule.from}
                onChange={(e) => updateRule(index, 'from', e.target.value)}
              />
              <span className="arrow-separator">
                <i className="fas fa-arrow-right"></i>
              </span>
              <input
                type="text"
                className="rule-to"
                placeholder="Replace with (e.g., •)"
                value={rule.to}
                onChange={(e) => updateRule(index, 'to', e.target.value)}
              />
              <button
                type="button"
                className="remove-rule-btn"
                title="Remove rule"
                onClick={() => removeRule(index)}
              >
                <i className="fas fa-trash"></i>
              </button>
            </div>
          ))}
        </div>
        <div className="rules-actions">
          <button type="button" className="save-rules-btn" id="saveRulesBtn" onClick={handleSave}>
            <i className="fas fa-save"></i> Save Rules
          </button>
          <button
            type="button"
            className="reset-rules-btn"
            id="resetRulesBtn"
            onClick={onReset}
          >
            <i className="fas fa-undo"></i> Reset to Default
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// COMPONENT: DebugTab
// Usage: <div class="debug-content"></div>
// ============================================

function DebugTab({ logs, onClear, onCopy }) {
  const debugLogRef = useRef(null);

  useEffect(() => {
    if (debugLogRef.current) {
      debugLogRef.current.scrollTop = debugLogRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="debug-content active" id="debugTab">
      <div className="debug-section">
        <div className="section-header">
          <h2><i className="fas fa-bug"></i> Debug Log</h2>
          <div className="debug-controls">
            <button type="button" className="copy-debug-btn" id="copyDebugBtn" onClick={onCopy}>
              <i className="fas fa-copy"></i> Copy Log
            </button>
            <button type="button" className="clear-debug-btn" id="clearDebugBtn" onClick={onClear}>
              <i className="fas fa-trash"></i> Clear Log
            </button>
          </div>
        </div>
        <div id="debugLog" className="debug-log" ref={debugLogRef}>
          {logs.map((log, index) => (
            <div key={index} className={`log-entry ${log.type}`}>
              [{log.timestamp}] {log.message}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================
// COMPONENT: Footer
// Usage: <footer></footer>
// ============================================

function Footer() {
  return (
    <footer>
      <p>
        Made with <i className="fas fa-heart"></i> | Press Convert then Copy with one click!
      </p>
    </footer>
  );
}

// ============================================
// COMPONENT: HiddenExamples
// Usage: Keep for reference
// ============================================

function HiddenExamples() {
  return (
    <>
      <div id="example1" style={{ display: 'none' }}>
        This *is* a **test** with ***multiple*** asterisks. **Bold text**
        disappears but *italic* becomes •bullet•. * Item 1 ** Item 2 (will be
        removed) *** Item 3 (will be removed) * Item 4 Formatting *is* preserved.
      </div>
      <div id="example2" style={{ display: 'none' }}>
        Test # ## ### ####<br />
        Test * ** *** ****
      </div>
    </>
  );
}

// ============================================
// MAIN APP COMPONENT
// ============================================

function App() {
  const [activeTab, setActiveTab] = useState('converter');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [patterns, setPatterns] = useState(['*', '**', '***', '#', '##', '###', '####']);
  const [removeEmojis, setRemoveEmojis] = useState(false);
  const [stats, setStats] = useState({ emojis: 0, patterns: 0, characters: 0 });
  const [canCopy, setCanCopy] = useState(false);
  const [copyStatus, setCopyStatus] = useState({ text: '', visible: false, success: false });
  const [debugLogs, setDebugLogs] = useState([]);
  const [debugCount, setDebugCount] = useState(0);
  const [conversionRules, setConversionRules] = useState([]);

  const defaultRules = [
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
    // Initialize with default rules
    setConversionRules(defaultRules);
  }, []);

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
    setCopyStatus({ text: '', visible: false, success: false });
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
        setCopyStatus({ text: 'Copied!', visible: true, success: true });
        addDebugLog('Copy successful', 'success');
        setTimeout(() => {
          setCopyStatus({ text: '', visible: false, success: false });
        }, 2000);
      } else {
        setCopyStatus({ text: 'Copy failed!', visible: true, success: false });
        addDebugLog('Copy failed', 'error');
        setTimeout(() => {
          setCopyStatus({ text: '', visible: false, success: false });
        }, 2000);
      }
    } catch (err) {
      setCopyStatus({ text: 'Copy failed!', visible: true, success: false });
      addDebugLog(`Copy error: ${err.message}`, 'error');
      setTimeout(() => {
        setCopyStatus({ text: '', visible: false, success: false });
      }, 2000);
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
    setPatterns(['*', '**', '***', '#', '##', '###', '####']);
    addDebugLog('Patterns reset to default', 'info');
  }, [addDebugLog]);

  return (
    <div className="container">
      <TabNavigation activeTab={activeTab} onTabChange={handleTabChange} badgeCount={debugCount} />
      <Header />

      {activeTab === 'converter' && (
        <>
          <div className="converter-box active">
            <InputSection
              inputText={inputText}
              setInputText={setInputText}
              charCount={inputText.length}
              onExample={handleExample}
              onClear={handleClear}
            />

            <Ticker />

            <PatternsSection
              patterns={patterns}
              setPatterns={setPatterns}
              removeEmojis={removeEmojis}
              setRemoveEmojis={setRemoveEmojis}
              onReset={handleResetPatterns}
            />

            <div className="controls">
              <button id="convertBtn" className="convert-btn" onClick={handleConvert}>
                <i className="fas fa-sync-alt"></i> Convert Text
              </button>
              <div className="arrow">
                <i className="fas fa-arrow-down"></i>
              </div>
            </div>

            <OutputSection
              output={outputText}
              stats={stats}
              onCopy={handleCopy}
              canCopy={canCopy}
            />
          </div>

          <Footer />
        </>
      )}

      {activeTab === 'conversion-rules' && (
        <ConversionRulesTab
          rules={conversionRules}
          setRules={setConversionRules}
          onSave={handleSaveRules}
          onReset={handleResetRules}
        />
      )}

      {activeTab === 'debug' && (
        <DebugTab logs={debugLogs} onClear={handleClearDebug} onCopy={handleCopyDebug} />
      )}

      <HiddenExamples />
    </div>
  );
}

// ============================================
// RENDER APP (React 18)
// ============================================

function renderApp() {
  const root = document.getElementById('react-root');
  if (root) {
    const reactRoot = ReactDOM.createRoot(root);
    reactRoot.render(<App />);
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
