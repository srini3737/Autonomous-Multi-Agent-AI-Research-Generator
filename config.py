import os
from dotenv import load_dotenv

load_dotenv()
os.environ["OPENAI_API_KEY"] = "NA"

from services.llm_service import get_llm
