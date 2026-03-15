<?php
header('Content-Type: application/json');

// ================= DEBUG VERSION =================
$alerts = []; // Store all debug alerts

$alerts[] = "{START: PHP script execution begins}";

// ================= CONFIGURATION =================
$alerts[] = "{CONFIG: Setting up configuration}";
$patterns = [
    '###' => ['action' => 'remove', 'debug' => 'Removing ###'],
    '##'  => ['action' => 'remove', 'debug' => 'Removing ##'],
    '#'   => ['action' => 'remove', 'debug' => 'Removing #'],
    '***' => ['action' => 'remove', 'debug' => 'Removing ***'],
    '**'  => ['action' => 'remove', 'debug' => 'Removing **'],
    '*'   => ['action' => 'change', 'to' => '•', 'debug' => 'Changing * to •'],
];
$alerts[] = "{CONFIG: Patterns configured: " . json_encode(array_keys($patterns)) . "}";
// ================================================

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $alerts[] = "{REQUEST: POST request detected}";
    
    $input = $_POST['text'] ?? '';
    $alerts[] = "{INPUT: Received input (length: " . strlen($input) . ")}";
    $alerts[] = "{INPUT_PREVIEW: '" . substr($input, 0, 100) . (strlen($input) > 100 ? '...' : '') . "'}";
    
    if (empty($input)) {
        $alerts[] = "{ERROR: Input is empty}";
        echo json_encode(['error' => 'No text provided', 'alerts' => $alerts]);
        exit;
    }
    
    $alerts[] = "{INIT: Initializing variables}";
    $result = '';
    $stats = [];
    $length = strlen($input);
    $i = 0;
    
    $alerts[] = "{LOOP: Starting while loop (length: $length)}";
    while ($i < $length) {
        $matched = false;
        
        // Try to match the LONGEST pattern first
        foreach ($patterns as $pattern => $settings) {
            $patternLength = strlen($pattern);
            
            // Check if this pattern matches at current position
            if ($i + $patternLength <= $length && 
                substr($input, $i, $patternLength) === $pattern) {
                
                $alerts[] = "{MATCH: Found '$pattern' at position $i}";
                $matched = true;
                $action = $settings['action'];
                
                // Track stats
                $stats[$pattern] = ($stats[$pattern] ?? 0) + 1;
                
                if ($action === 'remove') {
                    // Skip this pattern (don't add to result)
                    $alerts[] = "{ACTION: Removing '$pattern', skipping $patternLength characters}";
                    $i += $patternLength;
                } elseif ($action === 'change' && isset($settings['to'])) {
                    // Add the replacement
                    $result .= $settings['to'];
                    $alerts[] = "{ACTION: Changing '$pattern' to '{$settings['to']}'}";
                    $i += $patternLength;
                }
                
                break; // Found a match, move to next character
            }
        }
        
        if (!$matched) {
            // No pattern matched, keep the character
            $result .= $input[$i];
            $i++;
        }
    }
    
    $alerts[] = "{LOOP: While loop completed}";
    
    // Add final summary
    $alerts[] = "{SUMMARY: Processing complete}";
    $alerts[] = "{STATS: " . json_encode($stats) . "}";
    $alerts[] = "{RESULT_LENGTH: " . strlen($result) . " characters}";
    
    echo json_encode([
        'original' => $input,
        'converted' => $result,
        'stats' => $stats,
        'alerts' => $alerts,
        'patterns' => $patterns,
        'originalLength' => strlen($input),
        'convertedLength' => strlen($result)
    ]);
    
    $alerts[] = "{END: JSON response sent}";
    
} else {
    $alerts[] = "{ERROR: Not a POST request}";
    echo json_encode([
        'error' => 'Invalid request method',
        'alerts' => $alerts
    ]);
}
?>