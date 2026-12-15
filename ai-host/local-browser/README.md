# Free browser-local AI

The main app now offers an optional on-device AI mode powered by WebLLM and WebGPU.

## What this mode does

- Runs the Qwen2.5 0.5B Instruct quantized model inside the browser.
- Downloads model assets from the WebLLM model distribution the first time it is loaded.
- Keeps inference on the user's device; prompts are not sent to RunPod or an AI API in local mode.
- Uses existing Supabase records as app context when an agency action invokes the AI helper. The browser model itself does not read the database unless the app explicitly passes records into a task.
- Does not send messages, publish content, approve contracts, or initiate payments.

## Android instructions

1. Open the published app in Chrome, not an embedded in-app browser.
2. Sign in and open **AI assistant**.
3. Keep **On this device — free** selected.
4. Tap **Check device & load local model**.
5. If WebGPU is available, keep the tab open and wait for the model download/initialization to finish. Use Wi-Fi and keep the phone awake.
6. Enter a small test prompt and tap **Run AI task**.

The model is about 945 MB of estimated VRAM use, before browser overhead. Actual download size and memory use vary. Android WebGPU support varies by browser, OS version, GPU and device drivers. If the page reports that WebGPU is unavailable or the tab reloads, this phone/browser cannot run this model reliably. Do not repeatedly retry on a low-memory phone.

## Privacy and cost

- Local mode has no RunPod inference charges and requires no AI API key.
- Model files are downloaded from the WebLLM model host; prompt inference runs locally after loading.
- Supabase still handles sign-in and agency data. Existing agency data remains subject to the project's Supabase policies.
- Cloud mode calls the Supabase `agency-ai` Edge Function and needs a separately configured provider. RunPod is not free and remains disabled until its secrets and paid endpoint are deliberately configured.

## Limitations

This is a small 0.5B model intended for lightweight drafts and simple classification. It is not equivalent to a large hosted model, can make mistakes, and should not be trusted with legal, financial, or campaign performance decisions without human review. Browser-local models run separately on each user's device; they are not a shared central agency model.
