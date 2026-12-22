# VideoFactory — AI-Assisted Video Generation

A modular video generation workflow integrating Remotion, Kokoro Text-to-Speech, and a custom web interface to turn structured scripts into narrated, animated videos.

## Overview

VideoFactory automates narration generation, audio timing, and programmatic video rendering.

Before using the application, users prepare a video script and convert it into a structured JSON plan, either manually or with an external AI chatbot such as ChatGPT. The JSON is then loaded into VideoFactory for review, editing, and video production.

*AI chatbot interaction is currently a separate, manual step and is not integrated into the application.*

## Key Features

- **Structured JSON input:** Parse scene-based video plans containing narration and visual descriptions.
- **Interactive editing:** Review and modify individual narration sentences and visual descriptions through a custom web interface.
- **Automated narration:** Generate individual sentence-level audio clips using Kokoro ONNX.
- **Audio synchronization:** Calculate and store audio durations for synchronization with video scenes.
- **Programmatic rendering:** Compose and render videos using Remotion.
- **Production monitoring:** Track rendering status and preview completed videos through the interface.

## Workflow

1. **Prepare content:** Write a video script and convert it into the required JSON format, manually or using an AI chatbot.
2. **Load and review:** Paste the JSON plan into the interface, then review and edit scenes, narration, and visual descriptions.
3. **Generate narration:** Use Kokoro ONNX to convert individual narration sentences into audio clips.
4. **Calculate timing:** Use Python to calculate audio durations.
5. **Render video:** Use Remotion to combine visual components, animations, and narration into an MP4 video.

## JSON Input Format

The interface expects a title, an array of scenes, and individual narration beats:

```json
{
  "title": "Example Video",
  "scenes": [
    {
      "id": "scene_1",
      "beats": [
        {
          "id": "scene_1_beat_1",
          "narration": "The first narration sentence.",
          "visualType": "illustration",
          "description": "A character introduces the topic."
        }
      ]
    }
  ]
}
```

Every scene must contain at least one beat. Each beat includes a unique ID, narration, visual type, and visual description.

## Tech Stack

- **Languages:** JavaScript, TypeScript, Python
- **Video rendering:** Remotion
- **Text-to-speech:** Kokoro ONNX
- **Runtime:** Node.js
- **Content preparation:** ChatGPT or other external AI chatbots (optional)

## Setup Requirements

- Node.js and npm
- Python
- Dependencies in `Video/package.json` and `Voice/requirements.txt`
- Kokoro ONNX model files and voice data, obtained separately (not included due to file size).

## Future Improvements

- Integrate AI-assisted script and JSON generation into the interface.
- Expand visual templates and customization options.

## Screenshots

### VideoFactory Interface

![VideoFactory Interface](https://raw.githubusercontent.com/qinyaliu/VideoFactory/main/Screenshot%202026-12-22%20193653.png)

### Script and Scene Review

![Script and Scene Review](https://raw.githubusercontent.com/qinyaliu/VideoFactory/main/Screenshot%202026-12-22%20205437.png)

### Video Preview

![Video Preview](https://raw.githubusercontent.com/qinyaliu/VideoFactory/main/Screenshot%202026-12-22%20211045.png)

![Video Preview](https://raw.githubusercontent.com/qinyaliu/VideoFactory/main/Screenshot%202026-12-22%20211101.png)
