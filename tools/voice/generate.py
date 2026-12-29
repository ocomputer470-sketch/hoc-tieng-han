"""Tạo file giọng đọc cho mọi mục trong texts.json. Chạy trên GitHub Actions (xem voice.yml).

Giọng: Sohee, mô hình Qwen3-TTS 1.7B (Apache 2.0). Mô hình đôi khi đọc sai chữ đơn, nên mỗi
mục được đọc nhiều lần, Whisper nghe lại từng bản, và chỉ giữ bản được nhận ra đúng rõ nhất.
Dùng: python generate.py <phần> <tổng số phần> <thư mục ra>
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel
from transformers import WhisperForConditionalGeneration, WhisperProcessor

SHARD, SHARDS, OUT = int(sys.argv[1]), int(sys.argv[2]), Path(sys.argv[3])
STYLE = "한국어 선생님처럼 따뜻한 목소리로 천천히 또박또박 읽어 주세요."
MAX_TAKES, ENOUGH = 10, 3
SECONDS = {"syllable": (0.25, 1.1), "name": (0.35, 1.4), "word": (0.4, 1.6)}
ASR = "openai/whisper-large-v3-turbo"

groups = json.loads((Path(__file__).parent / "texts.json").read_text())
jobs = [(g, t) for g, texts in groups.items() for t in texts][SHARD::SHARDS]
OUT.mkdir(parents=True, exist_ok=True)

tts = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", device_map="cpu", dtype=torch.bfloat16)
proc = WhisperProcessor.from_pretrained(ASR)
asr = WhisperForConditionalGeneration.from_pretrained(ASR, dtype=torch.float32).eval()
tok = proc.tokenizer
PROMPT = tok.convert_tokens_to_ids(["<|startoftranscript|>", "<|ko|>", "<|transcribe|>", "<|notimestamps|>"])


@torch.no_grad()
def listen(wav, sr, candidates):
    """Trả về (câu nghe được, điểm log-xác suất của từng ứng viên)."""
    y = np.pad(librosa.resample(wav.astype(np.float32), orig_sr=sr, target_sr=16000), 4800)
    feats = proc(y, sampling_rate=16000, return_tensors="pt").input_features
    enc = asr.model.encoder(feats)
    ids = asr.generate(encoder_outputs=enc, language="ko", task="transcribe", max_new_tokens=24)
    heard = tok.decode(ids[0], skip_special_tokens=True).strip()
    scores = {}
    for c in candidates:
        seq = PROMPT + tok.encode(c, add_special_tokens=False) + [tok.eos_token_id]
        logits = asr(encoder_outputs=enc, decoder_input_ids=torch.tensor([seq])).logits[0].log_softmax(-1)
        scores[c] = sum(logits[i - 1, seq[i]].item() for i in range(len(PROMPT), len(seq)))
    return heard, scores


report = []
for group, text in jobs:
    good, tries = [], []
    lo, hi = SECONDS[group]
    for take in range(1, MAX_TAKES + 1):
        torch.manual_seed(take)
        # 12 token cho mỗi giây; chặn sớm các lần đọc lan man.
        wavs, sr = tts.generate_custom_voice(
            text=text + ".", language="Korean", speaker="Sohee", instruct=STYLE, max_new_tokens=36)
        wav, _ = librosa.effects.trim(wavs[0], top_db=35)
        seconds = round(len(wav) / sr, 2)
        if not lo <= seconds <= hi:
            tries.append({"take": take, "seconds": seconds})
            continue
        heard, scores = listen(wav, sr, groups[group])
        margin = round(scores[text] - max(v for k, v in scores.items() if k != text), 2)
        exact = re.sub(r"[^가-힣]", "", heard) == text
        tries.append({"take": take, "seconds": seconds, "heard": heard, "margin": margin})
        if margin > 0 and (exact or group != "word"):
            good.append((exact, margin, take, wav, sr))
        if len(good) >= ENOUGH:
            break
    entry = {"group": group, "text": text, "ok": bool(good), "tries": tries}
    if good:
        exact, margin, take, wav, sr = max(good, key=lambda g: g[:2])
        entry |= {"take": take, "exact": exact, "margin": margin}
        name = "-".join(f"{ord(c):x}" for c in text)
        sf.write(OUT / "tmp.wav", wav, sr)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", str(OUT / "tmp.wav"), "-af",
             "loudnorm=I=-18:TP=-2,adelay=40,apad=pad_dur=0.15", "-ar", "24000", "-ac", "1", "-b:a", "64k",
             str(OUT / f"{name}.mp3")], check=True)
        (OUT / "tmp.wav").unlink()
    report.append(entry)
    print(json.dumps(entry, ensure_ascii=False), flush=True)
    (OUT / f"report-{SHARD}.json").write_text(json.dumps(report, ensure_ascii=False, indent=1))
