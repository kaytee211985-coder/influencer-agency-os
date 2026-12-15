FROM runpod/pytorch:2.4.0-py3.10-cuda12.4.1-devel-ubuntu22.04

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY handler.py .
ENV MODEL_ID=Qwen/Qwen2.5-1.5B-Instruct
ENV MAX_INPUT_CHARS=12000
ENV MAX_NEW_TOKENS=700
CMD ["python", "-u", "handler.py"]
