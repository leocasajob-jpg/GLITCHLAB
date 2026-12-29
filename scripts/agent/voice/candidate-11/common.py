import re,os,json
O='/tmp/claude-0/s/266957980033/scratchpad/voci/'
P=["Imagine you pick up an upgrade that gives you an extra attack. You watch your little guy swing his sword... sure enough, there's the extra hit! You go back to watching the other thirty things trying to kill you.",
"Did you catch what went wrong? On some units, that extra attack just took the place of the next regular one. You got an upgrade... and ended up hitting the enemy roughly as often as you did before."]
TEXT=' '.join(P)
V={
'A-amico-che-racconta':"Male, early thirties, American. Natural, conversational YouTube storyteller talking to a friend about a game he loves. Warm mid-range voice with a slight rasp, lots of pitch variation, amused and curious, smiles while talking, relaxed pauses, never announcer-like",
'B-narratore-profondo':"Male, mid forties, American. Deep, textured, cinematic documentary narrator. Intimate and close to the microphone, dramatic contrast between quiet suspense and emphasis, expressive intonation, human breaths, unhurried",
'C-ironico-veloce':"Male, late twenties, American. Energetic, witty video essayist, quick pace, playful sarcasm, voice rises with excitement and drops for punchlines, very expressive and spontaneous",
'D-donna-coinvolgente':"Female, early thirties, American. Engaging, warm storyteller with a slightly husky voice, curious and emotional, lively intonation, natural conversational rhythm, smiles on surprising moments",
}
