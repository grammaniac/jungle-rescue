# 타일 러시 stops the default of a Space or Enter that is pressed anew as well.
from plant import sub
sub('arcade/zone/control.js',"if(e.repeat){if(e.code==='Space'||e.key==='Enter')e.preventDefault();return}","if(e.code==='Space'||e.key==='Enter')e.preventDefault();if(e.repeat)return")
