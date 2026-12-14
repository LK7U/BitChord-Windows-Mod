const w=new (require('worker_threads').Worker)(require('path').resolve(__dirname,'engine.cjs'));let n=0;
const start=Date.now();
w.on('message',m=>{console.log(Date.now()-start,m);if(++n===3)w.terminate()});
w.postMessage({id:1,lang:'en',texts:['My bus leaves at seven.','I love you so much','What are you so afraid of?','How did we get here?','Can you tell me where I am?']});
w.postMessage({id:2,lang:'fr',texts:['Je regarde la pluie tomber.','Je ne veux pas rester dans ma chambre.']});
w.postMessage({id:3,lang:'es',texts:['El coche de mi padre es azul.','Esta es una noche hermosa.']});
