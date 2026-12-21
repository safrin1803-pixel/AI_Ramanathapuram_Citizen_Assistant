import re
from typing import Dict, Any

TAMIL_UNICODE_RANGE = re.compile(r'[\u0b80-\u0bff]')

# Common Tanglish keywords used in Ramanathapuram and Tamil Nadu
TANGLISH_KEYWORDS = {
  "enna", "eppadi", "enge", "yaarukku", "solunga", "solren", "thittam", "irukku", 
  "kedaikkuma", "panrathu", "varum", "kudupangala", "thevai", "saandrithal", 
  "vivasayi", "meenavar", "maanavargal", "penn", "magalir", "udavi", "panam", 
  "kaasu", "dhaana", "dhan", "ku", "kku", "la", "oda", "oda", "paththi", "solla"
}

def detect_language(text: str) -> str:
    """
    Detects whether the input text is Tamil ('ta'), English ('en'), or Tanglish / Mixed ('mixed').
    Does NOT depend on user interface language.
    """
    if not text or not text.strip():
        return "ta"  # Default Tamil
        
    cleaned = text.strip()
    
    # 1. Direct Tamil Unicode script check
    tamil_char_count = len(TAMIL_UNICODE_RANGE.findall(cleaned))
    total_alpha_count = len(re.findall(r'[a-zA-Z\u0b80-\u0bff]', cleaned))
    
    if total_alpha_count > 0:
        tamil_ratio = tamil_char_count / total_alpha_count
        if tamil_ratio > 0.4:
            return "ta"
            
    # 2. Check for Tanglish (Tamil written in English script)
    words = [w.lower() for w in re.findall(r'\b[a-zA-Z]+\b', cleaned)]
    tanglish_matches = [w for w in words if w in TANGLISH_KEYWORDS]
    if len(tanglish_matches) >= 2 or (len(tanglish_matches) >= 1 and len(words) <= 4):
        return "mixed"
        
    # 3. Default to English if predominantly Latin alphabet
    latin_count = len(re.findall(r'[a-zA-Z]', cleaned))
    if latin_count > tamil_char_count:
        return "en"
        
    return "ta"

def resolve_target_response_language(
    user_input: str,
    response_preference: str = "match_input",
    interface_language: str = "ta"
) -> str:
    """
    Resolves the final language for assistant's reply and voice synthesis:
    1. match_input: Matches the language used in the current question (default)
    2. ta: Always reply in Tamil
    3. en: Always reply in English
    4. interface: Prefer currently active UI language
    """
    if response_preference == "ta":
        return "ta"
    if response_preference == "en":
        return "en"
    if response_preference == "interface":
        return interface_language if interface_language in ["ta", "en"] else "ta"
        
    # Default: match input
    detected = detect_language(user_input)
    if detected in ["ta", "mixed"]:
        return "ta"
    return "en"
