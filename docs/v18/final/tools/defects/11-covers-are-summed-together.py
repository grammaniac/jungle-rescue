# One row for each version: the two covers of a version are summed together.
from plant import sub
sub('journal.js',"   const key=item.version+' '+item.cover\n","   const key=item.version\n")
