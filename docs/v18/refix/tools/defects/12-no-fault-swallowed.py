from plant import sub
# The fault of a file that came after the page was closed is told as well, as it was before.
sub('tests/support/browser.mjs',"try{await change(route)}catch(fault){if(!page.isClosed())throw fault}","await change(route)")
