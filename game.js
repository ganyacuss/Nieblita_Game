const game = document.getElementById('game');
const specialRowDiv = document.getElementById('specialRow');
const scoreDisplay = document.getElementById('score');
const diamondDisplay = document.getElementById('diamonds');
const levelDisplay = document.getElementById('level');
const celebration = document.getElementById('celebration');

const evolution = ['🍪','🧁','🍰','🥮','🥐'];
const itemValues = {'🍪':5,'🧁':10,'🍰':15,'🥮':20,'🥐':30};

// Sonidos
const sounds = {
  venta: new Audio('sounds/venta.mp3'),
  nivelUp: new Audio('sounds/nivelUp.mp3')
};

// Variables de juego
let tiles = [], specialTiles = [], selected = null;
let score = parseInt(localStorage.getItem('nieblitaScore')) || 0;
let diamonds = parseInt(localStorage.getItem('nieblitaDiamonds')) || 0;
let level = parseInt(localStorage.getItem('nieblitaLevel')) || 1;
const rows = 5, cols = 4;

// Guardar progreso
function saveProgress(){
  localStorage.setItem('nieblitaScore', score);
  localStorage.setItem('nieblitaDiamonds', diamonds);
  localStorage.setItem('nieblitaLevel', level);
}

// Inicializar juego
function initGame(){
  tiles = []; game.innerHTML = '';
  for(let i=0; i<rows*cols; i++){
    const tile = {item:'🍪', special:false};
    tiles.push(tile);
    const div = document.createElement('div'); 
    div.className = 'tile'; div.innerText = tile.item; div.dataset.index = i;
    div.onclick = () => selectTile(i); 
    game.appendChild(div);
  }
  selected = null; createSpecialTiles(); updateBoard(); updateScore(); updateLevel();
  setInterval(saveProgress, 3000);
}

// Casillas especiales
function createSpecialTiles(){
  specialRowDiv.innerHTML=''; specialTiles=[];
  for(let i=0;i<3;i++){
    const tileObj={item:randomSpecialItem(), face:'😊', sold:false, timeLeft:12, interval:null};
    specialTiles.push(tileObj);
    const div=document.createElement('div'); div.className='tile'; div.dataset.index=i;
    const textDiv=document.createElement('div'); textDiv.innerText=tileObj.face+tileObj.item;
    div.appendChild(textDiv);
    div.onclick=()=>selectSpecial(i); specialRowDiv.appendChild(div);
    startSpecialTimer(i,div,tileObj,textDiv);
  }
}

function randomSpecialItem(){ return evolution[Math.floor(Math.random()*evolution.length)]; }

function startSpecialTimer(index,div,tileObj,textDiv){
  if(tileObj.interval) clearInterval(tileObj.interval);
  tileObj.timeLeft=12; tileObj.face='😊'; tileObj.sold=false;
  tileObj.interval=setInterval(()=>{
    tileObj.timeLeft--;
    if(tileObj.timeLeft>8) tileObj.face='😊'; 
    else if(tileObj.timeLeft>5) tileObj.face='😠'; 
    else if(tileObj.timeLeft>0) tileObj.face='😡';
    else { tileObj.item=randomSpecialItem(); tileObj.face='😊'; tileObj.sold=false; tileObj.timeLeft=12; }
    textDiv.innerText=tileObj.face+tileObj.item;
  },1000);
}

// Selección de dulces
function selectTile(index){
  const tile=tiles[index];
  if(selected===null){ selected=index; highlightTile(index,game); }
  else{
    const selTile=tiles[selected];
    if(tile.item===selTile.item && selected!==index){
      const nextIndex=evolution.indexOf(tile.item)+1;
      if(nextIndex<evolution.length){ selTile.item=evolution[nextIndex]; tile.item=''; }
      removeHighlight(selected,game); selected=null; updateBoard();
    } else { removeHighlight(selected,game); selected=null; showMessage('Selecciona correctamente 🍪🧁🍰🥮🥐'); }
  }
}

// Vender a casilla especial
function selectSpecial(index){
  if(selected===null) return;
  const mainTile=tiles[selected]; const specialTile=specialTiles[index];
  if(mainTile.item && specialTile.item && mainTile.item===specialTile.item){
    const earned=itemValues[mainTile.item]||0; score+=earned;
    showCoinAnimation(specialRowDiv.children[index],earned);
    
    // Sonido
    // sounds.venta.currentTime = 0; 
    // sounds.venta.play();

    mainTile.item=''; 
    specialTile.item=randomSpecialItem(); 
    specialTile.face='😊'; 
    specialTile.sold=true; 
    specialTile.timeLeft=12;
    updateBoard(); 
    updateSpecialRow(); 
    updateScore(); 
    checkLevel();
    removeHighlight(selected,game); 
    selected=null;
    showMessage(`💰 +${earned} Monedas!`);
    checkAllSold();
  }
}

// Animaciones
function showCoinAnimation(parent,earned){
  const span=document.createElement('span'); span.className='coinAnim'; span.innerText=`+${earned}💰`;
  parent.appendChild(span); setTimeout(()=>span.remove(),1000);
}

function checkAllSold(){
  if(specialTiles.every(t=>t.sold)){
    const texts=["Perfecto!","Asombroso!","Genial!","Satisfecho!"];
    celebration.innerText=texts[Math.floor(Math.random()*texts.length)];
    celebration.style.display='block';
    setTimeout(()=>celebration.style.display='none',2000);
    specialTiles.forEach((t,i)=>{ t.sold=false; t.item=randomSpecialItem(); t.face='😊'; t.timeLeft=12; updateSpecialRow(); });
  }
}

// Actualizar UI
function updateBoard(){ tiles.forEach((t,i)=>{ const div=game.children[i]; div.innerText=t.item; div.classList.toggle('hidden',!t.item); }); }
function updateSpecialRow(){ specialTiles.forEach((t,i)=>{ const div=specialRowDiv.children[i]; div.children[0].innerText=t.face+(t.item||''); }); }
function highlightTile(index,parent){ parent.children[index].style.border='2px solid #cc33ff'; }
function removeHighlight(index,parent){ parent.children[index].style.border='none'; }
function updateScore(){ scoreDisplay.innerText=`💰 Monedas: ${score}`; diamondDisplay.innerText=`💎 Diamantes: ${diamonds}`; }
function updateLevel(){ levelDisplay.innerText=`🏆 Nivel: ${level}`; }
function checkLevel(){ let newLevel=Math.floor(score/100)+1; if(newLevel>level){ level=newLevel; updateLevel(); showMessage('🎉 ¡Nivel aumentado!'); } }

// Botones
document.getElementById('regenAll').onclick=()=>{ if(diamonds>=1){ tiles.forEach(t=>{ if(!t.item) t.item='🍪'; }); diamonds--; updateScore(); updateBoard(); showMessage('✨ Casillas rellenadas!'); } else showMessage('No tienes diamantes 😢'); }
document.getElementById('buyDiamond').onclick=()=>{ if(score>=20){ score-=20; diamonds++; updateScore(); showMessage('💎 Compraste 1 diamante!'); } else showMessage('No tienes suficientes monedas 😢'); }

function showMessage(msg){ document.getElementById('message').innerText=msg; }

initGame();