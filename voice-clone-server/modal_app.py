"""
Sandflix Dedicated GPU Voice-Clone Server (Modal + Chatterbox TTS)
Pre-bakes assets/audio/jessica_girl_ref.wav at container startup for ~0.8-1.4s latency.
Deploy: modal deploy voice-clone-server/modal_app.py
"""
import io
import os
import modal

app = modal.App("sandflix-jessica-voice")

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("ffmpeg", "libsndfile1", "git")
    .pip_install(
        "torch",
        "torchaudio",
        "chatterbox-tts",
        "fastapi[standard]",
        "soundfile",
    )
    .add_local_file("assets/audio/jessica_girl_ref.wav", remote_path="/app/jessica_girl_ref.wav")
)


@app.cls(
    image=image,
    gpu="L4",
    scaledown_window=300,
    min_containers=1,
)
class JessicaVoiceService:
    @modal.enter()
    def load_model(self):
        import torch
        from chatterbox.tts import ChatterboxTTS

        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model = ChatterboxTTS.from_pretrained(device=self.device)
        # Pre-compute speaker conditionals once at startup so inference is ~0.8-1.4s
        self.model.prepare_conditionals("/app/jessica_girl_ref.wav", exaggeration=0.5)

    @modal.fastapi_endpoint(method="POST")
    def speak(self, payload: dict):
        import soundfile as sf
        from fastapi import Response

        text = str((payload or {}).get("text", "")).strip()[:400]
        if not text:
            return Response(content=b'{"error":"Missing text"}', status_code=400, media_type="application/json")

        api_secret = os.environ.get("VOICE_CLONE_API_KEY")
        if api_secret and (payload or {}).get("api_key") != api_secret:
            return Response(content=b'{"error":"Unauthorized"}', status_code=401, media_type="application/json")

        wav = self.model.generate(
            text,
            exaggeration=0.5,
            cfg_weight=0.5,
        )
        audio_np = wav.squeeze(0).detach().cpu().numpy()
        buf = io.BytesIO()
        sf.write(buf, audio_np, self.model.sr, format="WAV", subtype="PCM_16")
        return Response(content=buf.getvalue(), media_type="audio/wav")
