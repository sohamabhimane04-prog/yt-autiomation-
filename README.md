# yt-autiomation-
# Roblox hush hush Shorts (n8n)

Flow: Start > Settings > Ollama (llama3.2) story > Parse > Validate > Claude caption timing > Shotstack render > Wait/poll > Download > YouTube upload.

## Setup
1. In n8n, import `workflow/roblox_hush_shorts.json`.
2. Add credentials: Ollama, Anthropic, Shotstack (custom auth), YouTube OAuth2.
3. Set the YouTube node's Region Code and Category.
4. Set `youtube_privacy` to `private` while testing.

`code/` holds copies of the node code for reading; n8n runs the code inside the workflow JSON.

## Screenshots

### 01_settings
![01_settings](screenshots/01_settings.png)

### 02_ollama_story
![02_ollama_story](screenshots/02_ollama_story.png)

### 03_claude_video_director
![03_claude_video_director](screenshots/03_claude_video_director.png)

### 04_start_video_render
![04_start_video_render](screenshots/04_start_video_render.png)

### 05_check_render_status
![05_check_render_status](screenshots/05_check_render_status.png)

### 06_download_video
![06_download_video](screenshots/06_download_video.png)

### 07_youtube_upload
![07_youtube_upload](screenshots/07_youtube_upload.png)
