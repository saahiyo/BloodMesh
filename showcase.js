(() => {
  const reel=document.createElement('canvas'), c=reel.getContext('2d');
  reel.width=960;reel.height=1200;
  window.stage=(style,color,seed,n,force,phase)=>{
    $('forms').children[style].click(); $('swatches').children[color].click();
    for(const [id,value] of Object.entries({artSeed:seed,lineCount:n,force,phase})){
      $(id).value=value;$(id).dispatchEvent(new Event("input"));
    }
  };
  window.capture=(i,j,phase)=>new Promise(resolve=>{
    $('edition').width=$('edition').height=1080;
    $('phase').value=phase+Math.round(j*(i===1?23:12));
    $('phase').dispatchEvent(new Event('input'));
    requestAnimationFrame(()=>{
      c.fillStyle='#0b0a0e';c.fillRect(0,0,960,1200);
      c.drawImage($('edition'),0,120,960,960);
      c.textAlign='left';c.font='italic 900 50px Arial';c.fillStyle='#fff';c.fillText('Blood',38,78);
      c.fillStyle='#ff4755';c.fillText('Mesh',38+c.measureText('Blood').width,78);
      c.font='bold 23px monospace';c.textAlign='right';c.fillStyle='#ff6471';
      c.fillText('GENERATE   /   0'+(i+1)+'   OF   05',920,70);
      c.textAlign='left';c.fillStyle='#faf8ff';c.font='bold 31px Arial';
      c.fillText(['Made from math.','Afterglow','Orbital drift','Glass garden','Built in Blood.'][i],38,1150);
      c.textAlign='right';c.font='23px monospace';c.fillStyle='#ccc4d4';
      c.fillText(i===4?'bloodmesh.pages.dev':i===0?'NO PHOTOS   /   NO AI':'SEED '+$('artSeed').value+'   /   '+$('lineCount').value+' LINES',920,1148);
      c.fillStyle='#f83b4d';c.fillRect(0,1194,(i*60+j+1)*3.2,6);
      resolve(reel.toDataURL('image/jpeg',.97).split(',')[1]);
    });
  });
})();
