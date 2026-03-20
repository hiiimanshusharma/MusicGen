import openai
from app.config import get_settings

settings = get_settings()
client = openai.OpenAI(api_key=settings.openai_api_key)


def generate_lyrics(
    your_name: str,
    recipient_name: str,
    gender: str,
    relationship: str,
    occasion: str,
    story_input: str,
    include_rap: bool,
    genre: str,
    singer_voice: str,
    language: str,
    song_length: str,
    where_played: str = "",
    reference_song_url: str = "",
) -> dict:
    """Generate lyrics using OpenAI LLM (FR-013, FR-014).

    - Lyrics MUST include user-provided names (FR-014)
    - AI transforms raw user text into poetic lines (FR-014)
    - Also generates a Song Title (FR-016)

    Returns: {"lyrics": str, "song_title": str}
    """
    length_map = {"1min": "short (about 8-12 lines)", "2min": "medium (about 16-24 lines)", "3min": "long (about 24-36 lines)"}
    length_desc = length_map.get(song_length, "medium")

    rap_instruction = "Include a creative rap section in the middle or end of the song." if include_rap else "Do NOT include any rap sections."

    prompt = f"""You are a professional songwriter creating a deeply personal, custom song.

CONTEXT:
- From: {your_name}
- To: {recipient_name} ({gender})
- Relationship: {relationship}
- Occasion: {occasion}
{f"- Where played: {where_played}" if where_played else ""}
- Language: {language}
- Genre: {genre or "pop/contemporary"}
- Singer voice type: {singer_voice}
- Song length: {length_desc}

STORY & MEMORIES:
{story_input}

INSTRUCTIONS:
1. Write {length_desc} song lyrics in {language}.
2. You MUST include the names "{your_name}" and "{recipient_name}" naturally within the lyrics.
3. Transform the raw story/memories above into poetic, emotionally resonant lines.
4. {rap_instruction}
5. Include a catchy chorus that repeats.
6. Structure with verses, chorus, and optionally a bridge.
7. Generate a creative Song Title that captures the essence of the song.
{f"8. Style reference: {reference_song_url}" if reference_song_url else ""}

OUTPUT FORMAT:
Return ONLY in this exact format:

TITLE: [Song Title Here]

[Verse 1]
(lyrics...)

[Chorus]
(lyrics...)

[Verse 2]
(lyrics...)

[Chorus]
(lyrics...)

{"[Rap]" if include_rap else "[Bridge]"}
(lyrics...)

[Outro]
(lyrics...)
"""

    response = client.chat.completions.create(
        model="gpt-4",
        messages=[
            {"role": "system", "content": "You are a world-class songwriter. Write emotionally powerful, personal lyrics."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.8,
        max_tokens=2000,
    )

    content = response.choices[0].message.content or ""

    # Parse title and lyrics
    song_title = ""
    lyrics = content
    if content.startswith("TITLE:"):
        lines = content.split("\n", 1)
        song_title = lines[0].replace("TITLE:", "").strip()
        lyrics = lines[1].strip() if len(lines) > 1 else ""

    return {"lyrics": lyrics, "song_title": song_title}
