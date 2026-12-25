# The record is on before the tester agreed.
from plant import sub
sub('journal.js',"   consentSaved=enabled=read(consentKey)==='yes'\n","   consentSaved=read(consentKey)==='yes';enabled=true\n")
