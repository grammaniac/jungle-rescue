# On an upright screen the room beside the photo is counted as before the fix: 385 px.
from plant import sub
sub('index.html',"calc((90dvh - 404px)*.961 + 16px)","calc((90dvh - 385px)*.961 + 16px)")
