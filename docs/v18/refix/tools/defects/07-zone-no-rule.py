# 타일 러시 lets a repeated Space or Enter press the button under it, as before.
from plant import sub
sub('arcade/zone/control.js',"if(e.repeat){if(e.code==='Space'||e.key==='Enter')e.preventDefault();return}","if(e.repeat)return")
