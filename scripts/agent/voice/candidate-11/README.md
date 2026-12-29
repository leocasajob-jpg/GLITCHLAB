# Candidate channel voice 11 (NOT approved yet, 29 Dec 2026)
The client preferred "the man's voice" after 12 samples; taken to be number 11. Waiting for their choice between two long auditions.
- `voice-11-sample.wav`: the sample they heard. Synthetic: maya-research/maya1 (Apache-2.0) from a written description, no real person cloned.
- `audition_maya1.py`: original engine, first sentence of the sample as voice anchor. Speaker similarity 0.89-0.95 per line, WER 0. About 23x real time on 4 cores.
- `audition_voxcpm2.py`: openbmb/VoxCPM2 (Apache-2.0) cloning the synthetic sample, delivery written per line. Similarity 0.76-0.89. About 6x real time.
- The scripts keep their scratch paths; adapt them into `narrate.py` once a version is approved. `torch.jit.script` is shimmed for torch 2.16.
- Rejected by the client: Chatterbox narrator ("sounds fake, no tone") and Qwen3-TTS VoiceDesign / VoxCPM2 designed voices (samples 1-8).
