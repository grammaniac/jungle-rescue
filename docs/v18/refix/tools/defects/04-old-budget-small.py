# On a small upright screen the room beside the photo is counted as before the fix: 285 px.
from plant import sub
sub('index.html',"calc((90dvh - 296px)*.961 + 16px)","calc((90dvh - 285px)*.961 + 16px)")
