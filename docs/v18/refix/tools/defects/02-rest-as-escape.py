# A pad that goes away sends the stage an Escape instead of the break of a window that is left.
from plant import sub
sub('playground.js',"try{view.dispatchEvent(new view.Event('blur'))}catch(error){console.error(error)}","try{for(const type of ['keydown','keyup'])(view.document.activeElement||view.document.body).dispatchEvent(new view.KeyboardEvent(type,{code:'Escape',key:'Escape',bubbles:true,cancelable:true}))}catch(error){console.error(error)}")
