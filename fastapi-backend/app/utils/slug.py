import re
import unicodedata

def generate_slug(text: str) -> str:
    # Normalize unicode characters to remove accents
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode('ascii')
    # Lowercase
    text = text.lower()
    # Replace non-alphanumeric characters (except hyphens and spaces) with empty string
    text = re.sub(r'[^a-z0-9\s-]', '', text)
    # Replace multiple spaces/hyphens with a single hyphen
    text = re.sub(r'[\s-]+', '-', text)
    # Strip leading/trailing hyphens
    return text.strip('-')
