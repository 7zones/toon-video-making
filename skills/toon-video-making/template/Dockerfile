# reel-py: Python with ffmpeg for the mix and the checks (OpenCV for the motion check, librosa for the music map) (Whisper runs natively on Apple MLX instead)
FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir numpy scipy soundfile pyloudnorm opencv-python-headless librosa
