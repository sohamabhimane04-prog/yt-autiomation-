# yt-autiomation-
# Roblox hush hush Shorts (n8n)

Flow: Start > Settings > Ollama (llama3.2) story > Parse > Validate > Claude caption timing > Shotstack render > Wait/poll > Download > YouTube upload.

## Setup
1. In n8n, import `workflow/roblox_hush_shorts.json`.
2. Add credentials: Ollama, Anthropic, Shotstack (custom auth), YouTube OAuth2.
3. Set the YouTube node's Region Code and Category.
4. Set `youtube_privacy` to `private` while testing.

`code/` holds copies of the node code for reading; n8n runs the code inside the workflow JSON.
