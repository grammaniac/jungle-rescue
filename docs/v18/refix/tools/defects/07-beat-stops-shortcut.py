# 정글 비트 stops a repeated Space even when Ctrl, Alt or Meta is down.
from plant import sub
sub('arcade/beat/play.js',"if(e.altKey||e.ctrlKey||e.metaKey)return","if(!e.repeat&&(e.altKey||e.ctrlKey||e.metaKey))return")
