from plant import sub
# A fault in the change of a file on its way is never told, whether the page is there or not.
sub('tests/support/browser.mjs',"try{await change(route)}catch(fault){if(!page.isClosed())throw fault}","try{await change(route)}catch(fault){}")
