"""
Multi-Provider LLM Router for Live Production (zero extra SDK dependencies).

Supports (via `LLM_PROVIDER` in backend/.env):
  - `groq`       : Groq Cloud (Llama 3.3 70B — fast, free tier, OpenAI-compatible)
  - `openrouter` : OpenRouter (free & paid models, single OpenAI-compatible API)
  - `openai`     : OpenAI or any OpenAI-compatible API (`OPENAI_BASE_URL`)
  - `ollama`     : Self-hosted local Ollama (100% free, no API key, fully private)
  - `gemini`     : Google Gemini REST API (optional)
  - `none`       : Force deterministic database-grounded rule-based RAG only
  - `auto`       : Automatically pick first configured provider:
                   Groq -> OpenRouter -> OpenAI -> Ollama -> Gemini -> Rule-Based RAG
"""
import logging
from typing import Any, Dict, List, Optional, Tuple

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

PROVIDER_ORDER = ["groq", "openrouter", "openai", "ollama", "gemini"]


def get_llm_status() -> Dict[str, Any]:
    """Return honest, non-secret status for every configured LLM provider."""
    providers = {
        "groq": {
            "configured": bool(settings.GROQ_API_KEY),
            "model": settings.GROQ_MODEL,
            "requires_key": True,
        },
        "openrouter": {
            "configured": bool(settings.OPENROUTER_API_KEY),
            "model": settings.OPENROUTER_MODEL,
            "requires_key": True,
        },
        "openai": {
            "configured": bool(settings.OPENAI_API_KEY),
            "model": settings.OPENAI_MODEL,
            "base_url": settings.OPENAI_BASE_URL,
            "requires_key": True,
        },
        "ollama": {
            "configured": bool(settings.OLLAMA_BASE_URL),
            "model": settings.OLLAMA_MODEL,
            "base_url": settings.OLLAMA_BASE_URL,
            "requires_key": False,
        },
        "gemini": {
            "configured": bool(settings.GEMINI_API_KEY),
            "model": settings.DEFAULT_LLM_MODEL,
            "requires_key": True,
        },
    }

    requested = (settings.LLM_PROVIDER or "auto").strip().lower()
    active_provider = "rule_based_fallback"
    active_model = "deterministic-rag"

    if requested == "none":
        active_provider = "rule_based_fallback"
    elif requested in providers:
        if providers[requested]["configured"]:
            active_provider = requested
            active_model = providers[requested]["model"]
    else:  # auto
        for name in PROVIDER_ORDER:
            if providers[name]["configured"]:
                active_provider = name
                active_model = providers[name]["model"]
                break

    return {
        "requested_provider": requested,
        "active_provider": active_provider,
        "active_model": active_model,
        "external_llm_configured": active_provider != "rule_based_fallback",
        "fallback_mode": "deterministic_database_grounded_rag",
        "providers": providers,
    }


def _candidate_providers() -> List[str]:
    requested = (settings.LLM_PROVIDER or "auto").strip().lower()
    if requested == "none":
        return []
    if requested in PROVIDER_ORDER:
        return [requested]
    return list(PROVIDER_ORDER)


async def _call_openai_compatible(
    url: str,
    model: str,
    system_instruction: str,
    user_prompt: str,
    api_key: Optional[str] = None,
    extra_headers: Optional[Dict[str, str]] = None,
    timeout: float = 15.0,
) -> Optional[str]:
    headers: Dict[str, str] = {"Content-Type": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    if extra_headers:
        headers.update(extra_headers)

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_instruction},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.2,
        "max_tokens": 1000,
    }

    async with httpx.AsyncClient(timeout=timeout) as client:
        resp = await client.post(url, json=payload, headers=headers)
        if resp.status_code == 200:
            data = resp.json()
            choices = data.get("choices") or []
            if choices:
                return choices[0].get("message", {}).get("content")
        else:
            logger.warning(f"LLM endpoint {url} returned HTTP {resp.status_code}: {resp.text[:200]}")
    return None


async def _call_ollama(
    base_url: str,
    model: str,
    system_instruction: str,
    user_prompt: str,
    timeout: float = 25.0,
) -> Optional[str]:
    url = f"{base_url.rstrip('/')}/api/chat"
    payload = {
        "model": model,
        "stream": False,
        "messages": [
            {"role": "system", "content": system_instruction},
            {"role": "user", "content": user_prompt},
        ],
        "options": {"temperature": 0.2},
    }
    async with httpx.AsyncClient(timeout=timeout) as client:
        resp = await client.post(url, json=payload)
        if resp.status_code == 200:
            data = resp.json()
            return (data.get("message") or {}).get("content")
        logger.warning(f"Ollama returned HTTP {resp.status_code}: {resp.text[:200]}")
    return None


async def _call_gemini(
    api_key: str,
    model: str,
    system_instruction: str,
    user_prompt: str,
    timeout: float = 15.0,
) -> Optional[str]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "contents": [
            {"role": "user", "parts": [{"text": f"{system_instruction}\n\n{user_prompt}"}]}
        ],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 1000},
    }
    async with httpx.AsyncClient(timeout=timeout) as client:
        resp = await client.post(url, json=payload)
        if resp.status_code == 200:
            data = resp.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]
        logger.warning(f"Gemini returned HTTP {resp.status_code}: {resp.text[:200]}")
    return None


async def generate_grounded_reply(
    system_instruction: str,
    user_prompt: str,
) -> Tuple[Optional[str], str]:
    """
    Attempt grounded generation across configured providers in priority order.
    Returns `(text_or_none, provider_used)`.
    """
    timeout = float(settings.LLM_TIMEOUT_SECONDS or 15)

    for provider in _candidate_providers():
        try:
            text: Optional[str] = None
            if provider == "groq" and settings.GROQ_API_KEY:
                text = await _call_openai_compatible(
                    url="https://api.groq.com/openai/v1/chat/completions",
                    model=settings.GROQ_MODEL,
                    system_instruction=system_instruction,
                    user_prompt=user_prompt,
                    api_key=settings.GROQ_API_KEY,
                    timeout=timeout,
                )
            elif provider == "openrouter" and settings.OPENROUTER_API_KEY:
                text = await _call_openai_compatible(
                    url="https://openrouter.ai/api/v1/chat/completions",
                    model=settings.OPENROUTER_MODEL,
                    system_instruction=system_instruction,
                    user_prompt=user_prompt,
                    api_key=settings.OPENROUTER_API_KEY,
                    extra_headers={
                        "HTTP-Referer": "https://ramanathapuram-citizen-assistant.local",
                        "X-Title": "AI Dual-District Citizen Assistant",
                    },
                    timeout=timeout,
                )
            elif provider == "openai" and settings.OPENAI_API_KEY:
                url = f"{settings.OPENAI_BASE_URL.rstrip('/')}/chat/completions"
                text = await _call_openai_compatible(
                    url=url,
                    model=settings.OPENAI_MODEL,
                    system_instruction=system_instruction,
                    user_prompt=user_prompt,
                    api_key=settings.OPENAI_API_KEY,
                    timeout=timeout,
                )
            elif provider == "ollama" and settings.OLLAMA_BASE_URL:
                text = await _call_ollama(
                    base_url=settings.OLLAMA_BASE_URL,
                    model=settings.OLLAMA_MODEL,
                    system_instruction=system_instruction,
                    user_prompt=user_prompt,
                    timeout=max(timeout, 25.0),
                )
            elif provider == "gemini" and settings.GEMINI_API_KEY:
                text = await _call_gemini(
                    api_key=settings.GEMINI_API_KEY,
                    model=settings.DEFAULT_LLM_MODEL,
                    system_instruction=system_instruction,
                    user_prompt=user_prompt,
                    timeout=timeout,
                )

            if text and text.strip():
                return text.strip(), provider
        except Exception as exc:
            logger.warning(f"LLM provider '{provider}' failed, trying next fallback: {exc}")

    return None, "rule_based_fallback"
