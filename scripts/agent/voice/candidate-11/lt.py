L=["It's two in the morning. The house is quiet, and the only light in the room is coming from the television.",
"You've been stuck on this boss for three hours. You know every move it makes. You know exactly when it's going to swing.",
"And then... it does something it has never done before.",
"You drop the controller. <chuckle> Your cat leaves the room. Honestly, fair enough.",
"But that's the strange part. Somebody sat down and decided that would happen. They waited three hours to surprise you!",
"<sigh> And twenty years later, you still remember it."]
import re
def clean(x): return re.sub(r'<\w+> ?','',x)
