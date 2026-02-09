let scene,camera,renderer;
let car,ghost,statue;
let eyes=[],charmsObj=[];
let sanity=100,charms=0;
let move={up:false,down:false,left:false,right:false};
let ended=false;

init();
animate();

function init(){
 scene=new THREE.Scene();
 scene.fog=new THREE.Fog(0x000000,10,120);

 camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,0.1,1000);
 renderer=new THREE.WebGLRenderer();
 renderer.setSize(innerWidth,innerHeight);
 document.body.appendChild(renderer.domElement);

 const light=new THREE.PointLight(0xffffff,1,80);
 light.position.set(0,20,0);
 scene.add(light);

 // Ground
 const g=new THREE.Mesh(
  new THREE.PlaneGeometry(600,600),
  new THREE.MeshStandardMaterial({color:0x111111})
 );
 g.rotation.x=-Math.PI/2;
 scene.add(g);

 // Car
 car=new THREE.Mesh(
  new THREE.BoxGeometry(3,1.2,5),
  new THREE.MeshStandardMaterial({color:0x3344ff})
 );
 car.position.set(0,0.6,50);
 scene.add(car);

 camera.position.set(0,8,70);

 // Ghost
 ghost=new THREE.Mesh(
  new THREE.SphereGeometry(1.5,16,16),
  new THREE.MeshStandardMaterial({color:0xaa0000,emissive:0x220000})
 );
 ghost.position.set(0,3,-40);
 scene.add(ghost);

 // Statue
 statue=new THREE.Mesh(
  new THREE.CylinderGeometry(3,3,6,16),
  new THREE.MeshStandardMaterial({color:0x222222,emissive:0x000000})
 );
 statue.position.set(0,3,-150);
 scene.add(statue);

 createEyes(80);
 createCharms(6);
 bindButtons();
}

function rand(){return (Math.random()-0.5)*500;}

function createEyes(n){
 for(let i=0;i<n;i++){
  let e=new THREE.Mesh(
   new THREE.SphereGeometry(0.4,8,8),
   new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x550000})
  );
  e.position.set(rand(),2,rand());
  scene.add(e);
  eyes.push(e);
 }
}

function createCharms(n){
 for(let i=0;i<n;i++){
  let c=new THREE.Mesh(
   new THREE.BoxGeometry(0.8,0.8,0.8),
   new THREE.MeshStandardMaterial({color:0xffff00,emissive:0x333300})
  );
  c.position.set(rand(),1,rand());
  scene.add(c);
  charmsObj.push(c);
 }
}

function bind(id,key){
 const b=document.getElementById(id);
 b.onmousedown=()=>move[key]=true;
 b.onmouseup=()=>move[key]=false;
 b.ontouchstart=()=>move[key]=true;
 b.ontouchend=()=>move[key]=false;
}

function bindButtons(){
 bind("up","up");
 bind("down","down");
 bind("left","left");
 bind("right","right");
}

function animate(){
 requestAnimationFrame(animate);
 if(!ended){
  controlCar();
  ghostMove();
  sanityCheck();
  charmCheck();
  eyes.forEach(e=>e.lookAt(car.position)); // mắt nhìn theo
 }
 renderer.render(scene,camera);
}

function controlCar(){
 const s=1.2;
 if(move.up) car.position.z-=s;
 if(move.down) car.position.z+=s;
 if(move.left) car.position.x-=s;
 if(move.right) car.position.x+=s;

 camera.position.x=car.position.x;
 camera.position.z=car.position.z+20;
}

function ghostMove(){
 ghost.position.x=Math.sin(Date.now()*0.002)*60;
 ghost.position.y=3+Math.sin(Date.now()*0.005)*2;

 if(car.position.distanceTo(ghost.position)<4){
  alert("Hung thủ bắt được bạn!");
  location.reload();
 }
}

function sanityCheck(){
 eyes.forEach(e=>{
  if(car.position.distanceTo(e.position)<8){
   sanity-=0.05;
  }
 });

 if(sanity<40){
  camera.rotation.z=Math.sin(Date.now()*0.005)*0.06;
 }

 if(sanity<=0){
  alert("Bạn phát điên giữa rừng máu...");
  location.reload();
 }

 document.getElementById("sanity").innerText=Math.floor(sanity);
}

function charmCheck(){
 charmsObj.forEach((c,i)=>{
  if(c && car.position.distanceTo(c.position)<4){
   scene.remove(c);
   charmsObj[i]=null;
   charms++;
   document.getElementById("charms").innerText=charms;
  }
 });

 if(charms>=6) ritual();
}

function ritual(){
 ended=true;
 let t=0;
 let r=setInterval(()=>{
  t+=0.05;
  statue.material.emissive.setRGB(t,0,0);
  statue.rotation.y+=0.1;
  if(t>1.5){
   clearInterval(r);
   mirrorEnding();
  }
 },50);
}

function mirrorEnding(){
 document.body.innerHTML=`
 <div id="mirror" style="
 background:black;color:white;height:100vh;
 display:flex;justify-content:center;align-items:center;
 flex-direction:column;font-size:32px;">
 <div id="face">Bạn nhìn vào gương...</div>
 </div>`;

 let s=1;
 let g=setInterval(()=>{
  s+=0.05;
  let f=document.getElementById("face");
  f.style.transform=\`scale(\${s}) skew(\${s*5}deg)\`;
  f.innerText="Khuôn mặt trong gương... biến dạng thành quỷ";
  if(s>2){
   clearInterval(g);
   setTimeout(showCredits,3000);
  }
 },100);
}

function showCredits(){
 const c=document.createElement("div");
 c.style.position="fixed";
 c.style.bottom="-100%";
 c.style.width="100%";
 c.style.textAlign="center";
 c.style.color="white";
 c.style.fontSize="28px";
 c.style.background="black";
 c.style.paddingTop="100vh";
 c.innerHTML=`
 <p>A Horror Experience</p>
 <p>EYES IN THE WOODS</p>
 <br><br>
 <p>Story • Design • Code • Art • Sound</p>
 <br><br>
 <p style="font-size:40px;">Phú</p>
 <br><br>
 <p>You were never the hunter.</p>
 <p>You were the monster.</p>`;
 document.body.appendChild(c);

 let pos=-100;
 let sc=setInterval(()=>{
  pos+=0.25;
  c.style.bottom=pos+"%";
  if(pos>=100) clearInterval(sc);
 },16);
   }
