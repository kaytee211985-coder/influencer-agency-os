import os
import runpod
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

MODEL_ID = os.getenv("MODEL_ID", "Qwen/Qwen2.5-1.5B-Instruct")
MAX_INPUT_CHARS = int(os.getenv("MAX_INPUT_CHARS", "12000"))
MAX_NEW_TOKENS = int(os.getenv("MAX_NEW_TOKENS", "700"))

tokenizer = None
model = None

def load_model():
    global tokenizer, model
    if model is not None:
        return
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
    model = AutoModelForCausalLM.from_pretrained(
        MODEL_ID,
        torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32,
        device_map="auto",
        low_cpu_mem_usage=True,
    )
    model.eval()

def handler(job):
    data = job.get("input") or {}
    prompt = str(data.get("prompt") or "").strip()
    system = str(data.get("system") or "You are a careful influencer agency operations assistant. Do not invent facts, contacts, metrics, or guarantees.").strip()
    if not prompt:
        raise ValueError("input.prompt is required")
    if len(prompt) > MAX_INPUT_CHARS:
        raise ValueError(f"Prompt is too long; limit is {MAX_INPUT_CHARS} characters")

    load_model()
    messages = [
        {"role": "system", "content": system},
        {"role": "user", "content": prompt},
    ]
    rendered = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    inputs = tokenizer(rendered, return_tensors="pt").to(model.device)
    with torch.inference_mode():
        output = model.generate(
            **inputs,
            max_new_tokens=min(int(data.get("max_tokens", MAX_NEW_TOKENS)), MAX_NEW_TOKENS),
            do_sample=True,
            temperature=0.3,
            top_p=0.9,
            repetition_penalty=1.08,
            pad_token_id=tokenizer.eos_token_id,
        )
    generated = output[0][inputs["input_ids"].shape[1]:]
    answer = tokenizer.decode(generated, skip_special_tokens=True).strip()
    return {"output": answer, "model": MODEL_ID}

runpod.serverless.start({"handler": handler})
