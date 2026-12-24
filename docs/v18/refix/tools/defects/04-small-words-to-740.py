# The small words serve only up to 740 px of height, as before the fix.
from plant import sub
sub('index.html',"(max-aspect-ratio:1/1) and (max-height:800px)","(max-aspect-ratio:1/1) and (max-height:740px)",2)
