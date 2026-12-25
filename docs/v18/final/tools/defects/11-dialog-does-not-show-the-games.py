# The file has the sums for each game, the dialog shows none of them.
from plant import sub
sub('journal.js',"     '<div class=\"testNote\">'+builds.map(b=>'<div>'+build(b)+'　도전 '+b.summary.attempts+'　성공 '+b.summary.clears+'　실패 '+b.summary.failures+'　'+duration(b.summary.seconds)+'</div>').join('')+'</div>'+\n","")
