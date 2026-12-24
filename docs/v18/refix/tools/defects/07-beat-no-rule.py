# 정글 비트 lets a repeated Space or Enter press the button under it, as before.
from plant import sub
sub('arcade/beat/play.js',"if(e.repeat){if(e.code==='Space'||e.key==='Enter')e.preventDefault();return}","if(e.repeat)return")
