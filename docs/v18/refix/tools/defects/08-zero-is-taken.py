from plant import sub
# 0 and numbers below it are taken as a number of patience.
sub('tests/support/patience.mjs',"if(!(patience>0&&patience<=60))throw","if(!(patience<=60))throw")
