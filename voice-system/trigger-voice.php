<?php
/**
 * Trigger autoVoice.py when page loads
 */

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 0);  // Don't display in JSON response
ini_set('log_errors', 1);

// Path to Python script
$pythonScript = __DIR__ . '/autoVoice.py';

// Path to Python executable - try common paths
$pythonPaths = [
    'python',
    'python3',
    'C:/Python39/python.exe',
    'C:/Python38/python.exe',
    'C:/Python37/python.exe',
    'C:/Users/' . get_current_user() . '/AppData/Local/Programs/Python/Python39/python.exe',
    'C:/Users/' . get_current_user() . '/AppData/Local/Programs/Python/Python38/python.exe',
];

// Check if script exists
if (!file_exists($pythonScript)) {
    http_response_code(404);
    echo json_encode(['error' => 'autoVoice.py not found', 'script_path' => $pythonScript]);
    exit;
}

// Find working Python executable
$pythonPath = 'python';
foreach ($pythonPaths as $path) {
    if (strtoupper(substr(PHP_OS, 0, 3)) === 'WIN') {
        $testCmd = "where {$path} 2>nul";
    } else {
        $testCmd = "which {$path} 2>/dev/null";
    }
    $output = [];
    $return = 0;
    exec($testCmd, $output, $return);
    if ($return === 0 && !empty($output)) {
        $pythonPath = $path;
        break;
    }
}

// Run Python script in background (don't wait for response)
if (strtoupper(substr(PHP_OS, 0, 3)) === 'WIN') {
    // Windows - use start /B to run in background
    $command = "start /B {$pythonPath} \"{$pythonScript}\" 2>&1";
} else {
    // Linux/Mac
    $command = "{$pythonPath} \"{$pythonScript}\" > /dev/null 2>&1 &";
}

// Execute and capture any immediate errors
exec($command, $output, $returnCode);

// Return success immediately
echo json_encode([
    'success' => true,
    'message' => 'Voice triggered',
    'script' => $pythonScript,
    'python' => $pythonPath,
    'command' => $command
]);
?>
