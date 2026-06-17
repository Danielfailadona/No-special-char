"""
Simple AUTO Voice - Just say the phrase
"""

import numpy as np
from scipy import signal
import sounddevice as sd
import pyttsx3
import tempfile
import wave
import os

try:
    # Initialize
    tts = pyttsx3.init()
    tts.setProperty('rate', 110)  # Slow
    tts.setProperty('volume', 1.0)

    # The phrase
    phrase = "Sir, you are required to attend the bridge"

    # Generate speech
    temp_file = tempfile.NamedTemporaryFile(suffix='.wav', delete=False)
    tts.save_to_file(phrase, temp_file.name)
    tts.runAndWait()

    # Load audio
    with wave.open(temp_file.name, 'rb') as wf:
        frames = wf.readframes(wf.getnframes())
        audio = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
        rate = wf.getframerate()

    # Apply deep effects
    t = np.arange(len(audio)) / rate

    # Pitch down (deeper)
    audio = signal.resample(audio, int(len(audio) * 0.85))

    # Add slow vibrato
    audio = audio * (1 + 0.02 * np.sin(2 * np.pi * 3.5 * t[:len(audio)]))

    # Add low ring modulation
    audio = audio * (0.7 + 0.3 * np.sin(2 * np.pi * 60 * t[:len(audio)]))

    # Low-pass filter
    sos = signal.butter(4, 2500, 'low', fs=rate, output='sos')
    audio = signal.sosfilt(sos, audio)

    # Normalize
    audio = audio / np.max(np.abs(audio)) * 0.9

    # Play it
    sd.play(audio, rate)
    sd.wait()

    # Cleanup
    os.unlink(temp_file.name)
    
except Exception as e:
    # Silently fail - don't break the page load
    pass