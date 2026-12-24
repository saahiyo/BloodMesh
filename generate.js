(() => {
  const palettes = [
    ["Solar flare","#100819","#561439","#ff384d","#ff9154","#fff3af"],
    ["Glacier","#040e1e","#122f65","#128fba","#40f9d6","#dffffa"],
    ["Ultraviolet","#0b061c","#32125f","#8867ff","#ff58be","#ffe1bb"],
    ["Jade","#001712","#0c453a","#2eaf78","#c2e855","#fff6b0"],
    ["Porcelain","#101114","#30313c","#85899e","#d4d2ce","#fff6e8"]
  ];
  const canvas=$("edition"), seed=$("artSeed"), lines=$("lineCount"), force=$("force"), phase=$("phase");
  const wasm=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(WASM),c=>c.charCodeAt(0)))).exports;
  const ptr=wasm.memory.grow(14)*65536, data=new Int32Array(wasm.memory.buffer,ptr,514*400);
  let style=0, palette=0, pending=0;
  function draw(target=canvas,vector=false) {
    const ctx=target.getContext("2d"), n=+lines.value, s=+seed.value;
    const [,bg,shade,low,mid,high]=palettes[palette];
    const out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4096 4096" width="4096" height="4096">'];
    ctx.setTransform(target.width/4096,0,0,target.height/4096,0,0);
    ctx.globalAlpha=1;
    ctx.fillStyle=bg; ctx.fillRect(0,0,4096,4096);
    if(vector) out.push('<rect width="4096" height="4096" fill="'+bg+'"/>');
    function disc(x,y,r,color,opacity){
      ctx.globalAlpha=opacity; ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      if(vector) out.push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" opacity="'+opacity+'"/>');
    }
    function geometry(mode,count){
      const size=wasm.generate(ptr,data.length,mode,s,count,+force.value,+phase.value);
      if(size!==count*(mode===3?3:514)) throw Error("Invalid Blood geometry");
    }
    geometry(3,400);
    const [x,y,r]=data;
    for(let i=50;i>0;i--)disc(style?2048:x,style?2048:y,(style?800:r)+i*42,style?shade:low,0.018);
    for(let i=3;i<1200;i+=3)disc(data[i],data[i+1],data[i+2],high,0.58);
    if(!style){
      disc(x,y,r,mid,1);
      for(let j=1;j<=32;j++)disc(x,y-j*5,r-j*5,high,.048);
    }
    const stops=[high,mid,low,shade,mid,high];
    function tint(t){
      const i=Math.min(4,Math.floor(t*5)), f=t*5-i;
      const channel=(c,k)=>parseInt(c.slice(k,k+2),16);
      return 'rgb('+[1,3,5].map(k=>Math.round(channel(stops[i],k)*(1-f)+channel(stops[i+1],k)*f)).join(',')+')';
    }
    geometry(style,n);
    ctx.lineJoin="round";
    for(let row=0;row<n;row++){
      const start=row*514, path=new Path2D();
      let points='';
      for(let k=start;k<start+514;k+=2){
        path.lineTo(data[k],data[k+1]);
        if(vector) points+=data[k]+','+data[k+1]+' ';
      }
      const f=row/(n-1), ridge=!style && row%(n/6)===0;
      if(ridge){
        const area=new Path2D(path);area.lineTo(4096,4096);area.lineTo(0,4096);
        ctx.globalAlpha=1;ctx.fillStyle=bg;ctx.fill(area);
        if(vector)out.push('<polygon points="'+points+'4096,4096 0,4096" fill="'+bg+'"/>');
      }
      const color=tint(style?f:0.03+f*.55);
      const alpha=style?Math.min(.95,96/n+.13):.96-.72*((row*6%n)/n);
      const width=ridge?9:style?4.5:5;
      ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path);
      if(vector)out.push('<polyline fill="none" stroke-linejoin="round" points="'+points+'" stroke="'+color+'" stroke-width="'+width+'" opacity="'+alpha+'"/>');
    }
    ctx.globalAlpha=1;
    if(vector)return out.join('')+'</svg>';
  }
  function refresh(){
    $("artTitle").textContent=["Afterglow","Orbital drift","Glass garden"][style];
    $("paletteName").textContent=palettes[palette][0];
    $("lineValue").textContent=lines.value;
    $("forceValue").textContent=force.value+"%";
    $("phaseValue").textContent=Math.floor(360*phase.value/4096)+"°";
    for(const [group,index] of [["forms",style],["swatches",palette]])
      Array.from($(group).children).forEach((b,i)=>b.setAttribute("aria-pressed",i===index));
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>draw());
  }
  palettes.forEach(([name,bg,a,b,c,d],i)=>{
    const button=document.createElement("button");
    button.title=name;button.setAttribute("aria-label",name);
    button.style.background="linear-gradient(110deg,"+[a,b,c,d].join(",")+")";
    button.onclick=()=>{palette=i;refresh()};
    $("swatches").append(button);
  });
  Array.from($("forms").children).forEach((b,i)=>b.onclick=()=>{style=i;refresh()});
  for(const el of [lines,force,phase])el.oninput=refresh;
  seed.oninput=()=>{if(seed.value!==""&&seed.validity.valid)refresh()};
  seed.onchange=()=>{seed.value=Math.max(0,Math.min(65535,Math.round(+seed.value)));refresh()};
  $("shuffle").onclick=()=>{seed.value=crypto.getRandomValues(new Uint16Array(1))[0];refresh()};
  function save(blob,ext){
    const a=document.createElement("a");
    a.download=["BloodMesh",style,palette,seed.value,lines.value,force.value,phase.value].join("-")+"."+ext;
    a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  $("saveVector").onclick=()=>save(new Blob([draw(canvas,true)],{type:"image/svg+xml"}),"svg");
  $("saveRaster").onclick=()=>{
    const image=document.createElement("canvas");image.width=image.height=4096;
    draw(image);image.toBlob(blob=>save(blob,"png"));
  };
  let animation=0;
  function motion(on){
    cancelAnimationFrame(animation);
    animation=0;
    $("motion").textContent=on?"Pause":"Animate";
    $("motion").setAttribute("aria-pressed",on);
    if(!on)return;
    let last=performance.now();
    function tick(now){
      if(now-last>=32){
        liquid(phase,(+phase.value+Math.round(Math.min(100,now-last)*.28))%4096);
        last=now;
        refresh();
      }
      animation=requestAnimationFrame(tick);
    }
    animation=requestAnimationFrame(tick);
  }
  $("motion").onclick=()=>motion(!animation);
  phase.onpointerdown=()=>motion(false);
  function mode(on){
    motion(false);
    document.body.classList.toggle("generating",on);
    $("transform").setAttribute("aria-pressed",!on);
    $("generate").setAttribute("aria-pressed",on);
    $("popup").hidden=true;
    if(on){playing=false;refresh()}
    else {if(!photoData)choose(0);resize();dirty=true}
  }
  $("generate").onclick=()=>{mode(true);history.replaceState(null,"","#generate")};
  $("transform").onclick=()=>{mode(false);history.replaceState(null,"",location.href.split("#")[0])};
  if(location.hash==="#generate") mode(true);
})();
