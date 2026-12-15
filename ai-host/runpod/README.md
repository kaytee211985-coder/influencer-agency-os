# Influencer Agency OS — RunPod AI worker

This directory contains the model worker image. The repository stores code; RunPod runs the model. GitHub Pages does not run this worker.

## Cost warning

RunPod Serverless is usage-billed, not a free hosting tier. Do not create an endpoint or send live traffic until you deliberately add a payment method and set a spending limit. This worker is designed to scale to zero when idle, but each worker-second is billable.

## Worker behavior

- Model: `Qwen/Qwen2.5-1.5B-Instruct` (downloaded at worker startup; model weights are not committed here).
- Input: `{ "prompt": "...", "system": "...", "max_tokens": 700 }`.
- Output: `{ "output": "...", "model": "..." }`.
- No database credentials are used by this worker. Supabase authenticates the user and acts as the private gateway.

## Deploy when budget is approved

1. Build this directory as a Docker image and push it to a container registry.
2. In RunPod, create a Serverless endpoint using that image. Select a GPU with enough VRAM for the 1.5B model, enable scale-to-zero/flex workers, and set conservative max workers.
3. Set the endpoint's request timeout high enough for model cold start and inference.
4. Copy the endpoint ID and API key into Supabase Edge Function secrets only:
   - `RUNPOD_ENDPOINT_ID`
   - `RUNPOD_API_KEY`
5. Never place the RunPod API key in `index.html`, GitHub, browser storage, or a public environment variable.

## Local smoke test

The handler expects a RunPod job event with an `input` object. Test with:
```json
{
  "input": {
    "system": "You are a helpful assistant.",
    "prompt": "Write a two-sentence creator outreach draft."
  }
}
```

No endpoint is provisioned by this repository. No paid compute is started by committing these files.
