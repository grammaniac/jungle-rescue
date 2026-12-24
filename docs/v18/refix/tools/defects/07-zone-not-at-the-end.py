# 타일 러시 keeps its rule except on the screen at the end of a run.
from plant import sub
sub('arcade/zone/control.js',"if(e.repeat){if(e.code==='Space'||e.key==='Enter')e.preventDefault();return}","if(e.repeat){if(phase!=='result'&&(e.code==='Space'||e.key==='Enter'))e.preventDefault();return}")
