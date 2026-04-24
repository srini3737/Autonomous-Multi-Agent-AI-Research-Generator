import os
from typing import Any, Dict, Iterable, Optional

from dotenv import load_dotenv
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq

load_dotenv()


MODEL_BY_ROLE: Dict[str, str] = {
    # Updated to currently supported Groq models.
    "planner": "llama-3.1-8b-instant",
    "retriever": "llama-3.1-8b-instant",
    "analyzer": "llama-3.1-8b-instant",
    "writer": "llama-3.3-70b-versatile",
    "reviewer": "llama-3.3-70b-versatile",
}

TEMPERATURE_BY_ROLE: Dict[str, float] = {
    "planner": 0.2,
    "retriever": 0.1,
    "analyzer": 0.2,
    "writer": 0.35,
    "reviewer": 0.15,
}


def get_llm(role: str, *, streaming: bool = False) -> ChatGroq:
    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY is not set in the environment.")

    normalized_role = role.lower().strip()
    model_name = MODEL_BY_ROLE.get(normalized_role, MODEL_BY_ROLE["writer"])
    temperature = TEMPERATURE_BY_ROLE.get(normalized_role, 0.2)

    return ChatGroq(
        model=model_name,
        temperature=temperature,
        groq_api_key=api_key,
        streaming=streaming,
    )


def build_messages(system_prompt: str, user_prompt: str) -> list[Any]:
    return [
        SystemMessage(content=system_prompt.strip()),
        HumanMessage(content=user_prompt.strip()),
    ]


def coerce_text(content: Any) -> str:
    if isinstance(content, str):
        return content

    if isinstance(content, list):
        parts: list[str] = []
        for item in content:
            if isinstance(item, dict):
                text = item.get("text")
                if text:
                    parts.append(str(text))
            else:
                parts.append(str(item))
        return "".join(parts)

    return str(content)


def invoke_text(role: str, system_prompt: str, user_prompt: str) -> str:
    llm = get_llm(role)
    response = llm.invoke(build_messages(system_prompt, user_prompt))
    return coerce_text(response.content).strip()


def stream_text(
    role: str,
    system_prompt: str,
    user_prompt: str,
) -> Iterable[str]:
    llm = get_llm(role, streaming=True)
    for chunk in llm.stream(build_messages(system_prompt, user_prompt)):
        text = coerce_text(getattr(chunk, "content", ""))
        if text:
            yield text


def describe_role_config(role: str) -> Optional[Dict[str, Any]]:
    normalized_role = role.lower().strip()
    if normalized_role not in MODEL_BY_ROLE:
        return None

    return {
        "role": normalized_role,
        "model": MODEL_BY_ROLE[normalized_role],
        "temperature": TEMPERATURE_BY_ROLE[normalized_role],
    }
