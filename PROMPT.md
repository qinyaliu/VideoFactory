# JSON Generation Prompt

Use this prompt with ChatGPT or another AI chatbot to convert a video script into the JSON format required by VideoFactory.

## Prompt

```text
Convert the video script below into a valid JSON plan
for a video production interface.

Follow these requirements:

1. Return valid JSON only. Do not include Markdown
   code fences, explanations, or additional text.

2. Use exactly this structure:

{
  "title": "Video title",
  "scenes": [
    {
      "id": "scene_1",
      "beats": [
        {
          "id": "scene_1_beat_1",
          "narration": "One narration sentence.",
          "visualType": "illustration",
          "description": "Description of the visual."
        }
      ]
    }
  ]
}

3. Divide the script into logical scenes based on
   changes in topic, setting, or narrative progression.

4. Divide each scene into individual visual beats.
   Each beat should normally contain one complete
   narration sentence.

5. Preserve the original script's wording and meaning.
   Do not invent narration or omit important information.

6. Give each scene a unique ID:
   scene_1, scene_2, scene_3, etc.

7. Give each beat a unique ID:
   scene_1_beat_1, scene_1_beat_2, etc.

8. For every beat:
   - narration: The exact sentence to be spoken.
   - visualType: A concise visual category, such as
     illustration, character, text, diagram, or animation.
   - description: Describe what appears on screen
     and what happens visually.

9. Every scene must contain at least one beat.

10. Ensure all required fields are present and all
    JSON syntax is valid.

VIDEO SCRIPT:

[PASTE YOUR COMPLETE SCRIPT HERE]
```

## How to Use

1. Write or generate a video script.
2. Copy the prompt above into an AI chatbot.
3. Replace `[PASTE YOUR COMPLETE SCRIPT HERE]` with your script.
4. Ask the chatbot to generate the JSON.
5. Copy the resulting JSON into the VideoFactory interface.
6. Load the plan, review the scenes and beats, and make any necessary edits before production.

**Note:** The AI chatbot is an optional external tool. It is not integrated into VideoFactory.
