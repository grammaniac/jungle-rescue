# 정글 비트 stops the default of every repeated key, Tab as well.
from plant import sub
sub('arcade/beat/play.js',"if(e.repeat){if(e.code==='Space'||e.key==='Enter')e.preventDefault();return}","if(e.repeat){e.preventDefault();return}")
