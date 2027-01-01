import {CanvasTexture, Mesh, MeshBasicMaterial, NearestFilter, OrthographicCamera,
  PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer} from 'three'
import {brush, logo} from './art.js'
import {playerSheet,renderPlayer,sprite} from './players.js'

logo(document.querySelector('#logo').getContext('2d'))
const surface=document.createElement('canvas')
document.querySelector('#scene').append(surface)
const gl=surface.getContext('webgl2',{alpha:false,antialias:false})
const renderer=gl && new WebGLRenderer({canvas:surface,context:gl})
const fallback=gl ? null : surface.getContext('2d')
const scene=new Scene()
const camera=new OrthographicCamera(-1,1,1,-1,.1,10)
camera.position.z=5
function layer(z) {
  const canvas=document.createElement('canvas')
  const map=new CanvasTexture(canvas)
  map.magFilter=map.minFilter=NearestFilter
  map.generateMipmaps=false
  map.colorSpace=SRGBColorSpace
  const plane=new Mesh(new PlaneGeometry(2,2),new MeshBasicMaterial({map,transparent:true}))
  plane.position.z=z
  scene.add(plane)
  return {canvas,ctx:canvas.getContext('2d'),plane,map}
}
const layers=[0,1,2].map(layer)
const players=[true,false].map(pink=>{
  const portrait=layer(3)
  portrait.canvas.width=sprite.width
  portrait.canvas.height=sprite.height
  portrait.render=renderPlayer(portrait.canvas,pink)
  return portrait
})
let w,h,stars,offset=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const floor=()=>h-24

function landscape() {
  let seed=189
  const random=n=>Math.floor(n*((seed=seed*16807%2147483647)/2147483647))
  const sky=layers[0].ctx
  const {box,oval,light}=brush(sky)
  const gradient=sky.createLinearGradient(0,0,0,h)
  for(const [pos,color] of [[0,'#10082f'],[.33,'#241454'],[.56,'#5430ac'],[.74,'#da54b5'],[.87,'#ff93cb'],[1,'#7644c9']])
    gradient.addColorStop(pos,color)
  box(gradient,0,0,w,h)
  stars=Array.from({length:Math.round(w*h/600)},()=>[random(w),random(h*.7),random(100)])
  for(const [x,y,k] of stars) box(['#967aff','#fc8edf','#fff3cd','#70e6ff'][k%4],x,y)
  const mx=Math.round(.14*w),my=Math.round((w<320?.12:.26)*h)
  light('#ffca8466',mx,my,44)
  for(let y=-12;y<=12;y++) {
    const radius=Math.round(Math.sqrt(150-y*y))
    for(let x=-radius;x<=radius;x++) if((x-5)**2+(y+4)**2>121)
      box(y>7?'#ffd490':'#fff0b9',mx+x,my+y)
  }
  for(let i=0;i<22;i++) {
    const x=random(w),y=random(h*.32)+Math.floor(h*.41)
    const tint=y>h*.58?'#e993ca4f':'#8e7ad930'
    for(let j=0;j<6;j++) {
      const r=random(11)+4
      oval(tint,x+j*8,y-r/3,r+6,Math.ceil(r/2))
    }
    box('#ef98de44',x-4,y+4,51)
  }
  const city=brush(layers[1].ctx)
  for(let depth=0;depth<3;depth++) {
    for(let x=-5;x<w+6;) {
      const width=6+random(12)+depth*3
      const y=h-24-Math.floor(h*(.15-depth*.048))-random(h*.15)
      const color=['#7644af','#452986','#241951'][depth]
      city.box(color,x,y,width,h-y)
      city.box(color,x+2,y-3,width-5,4)
      if(random(3)===1) {
        city.box(color,x+4,y-12,1,12)
        city.box('#ff96ba',x+4,y-12)
      }
      for(let a=2;a<width-2;a+=4) for(let b=y+3;b<h;b+=5)
        if(random(3)===0) city.box(['#ffdf96','#ff67cd','#78e4ff','#8875ec'][random(4)],x+a,b,2,2)
      x+=width+random(3)
    }
  }
}

function foreground(t) {
  const c=layers[2].ctx
  c.clearRect(0,0,w,h)
  const {box,star,oval,light,poly}=brush(c)
  for(const [x,y,k] of stars) {
    if(k%9) continue
    const glow=Math.sin(t*1.6+k)
    c.globalAlpha=.62+glow*.37
    star(x,y,k%2?'#fffac9':'#b6ebff',k%3===0 && glow>.65?2:1)
    light('#efadfa59',x,y,5)
  }
  c.globalAlpha=1
  const base=floor(), ink='#130e2c'
  box(ink,0,base-5,w,31)
  box('#563680',0,base-3,w,19)
  box('#ff99d6',0,base-3,w,2)
  box('#33205f',0,base+14,w,2)
  for(let i=0;i<w;i+=17) box('#8857b5',i,base+3+i%9,11)
  light('#ff5aa95c',w*.16,base-49,68)
  light('#56d5ff55',w*.84,base-49,68)
  c.save()
  c.translate(Math.round(w/2),base)
  // A third player moves a pawn across the board.
  const fur='#ffe9ce'
  oval(ink,0,-12,17,14)
  poly(ink,-16,-16,-14,-31,-4,-24,4,-24,14,-31,16,-16)
  oval(fur,0,-12,15,12)
  poly(fur,-14,-16,-13,-28,-4,-21,4,-21,13,-28,14,-16)
  for(const x of [-9,9]) {
    box('#ff9b98',x-2,-22,4,2)
    if(t%5<.18) box(ink,x-1,-11,4)
    else oval(ink,x,-12,1,2)
    box('#ff88a8',x-2,-8,4)
  }
  box(ink,-3,-9,3);box(ink,1,-9,3);box(ink,0,-10)
  star(12,-21,ink,3);star(12,-21,'#ff579b',2)
  box(ink,-28,0,56,13);box('#ffba94',-26,1,52,10)
  for(let y=0;y<3;y++) for(let x=0;x<10;x++)
    if((x+y)%2===0) box('#a65381',x*5-25,y*3+2,5,3)
  const move=Math.round(4*Math.sin(t*1.8))
  oval(ink,-11+move,0,5,4);oval(fur,-11+move,0,4,3)
  for(const [x,y,color] of [[-10+move,6,'#6df0db'],[15,3,'#ff77a4']]) {
    box(ink,x-3,y-3,7,5);oval(ink,x,y-5,3)
    box(color,x-2,y-2,5,3);oval(color,x,y-5,2)
    box('#fff',x-1,y-6,2)
  }
  c.restore()
}

function paint(t) {
  foreground(t)
  layers[2].map.needsUpdate=true
  const x=Math.round(offset*3)
  layers[1].plane.position.x=2*x/w
  if(fallback) layers.forEach(({canvas},i)=>fallback.drawImage(canvas,i===1?x:0,0,w,h))
  players.forEach(({render,map,plane,canvas})=>{
    render(t)
    map.needsUpdate=true
    const {scale,position}=plane
    fallback?.drawImage(canvas,(1+position.x-scale.x)*w/2,(1-position.y-scale.y)*h/2,scale.x*w,scale.y*h)
  })
  renderer?.render(scene,camera)
}
function resize() {
  const scale=Math.min(innerWidth/230,Math.max(2,innerHeight/278,innerWidth/500))
  w=Math.round(innerWidth/scale)
  h=Math.round(innerHeight/scale)
  const density=Math.min(devicePixelRatio,2,1920/innerWidth)
  surface.width=Math.round(innerWidth*density)
  surface.height=Math.round(innerHeight*density)
  renderer?.setSize(surface.width,surface.height,false)
  if(fallback) {
    fallback.setTransform(surface.width/w,0,0,surface.height/h,0,0)
    fallback.imageSmoothingEnabled=false
  }
  // Match the pixel pitch on both axes and rest the elbows on the table.
  const {width:sw,height:sh}=surface
  const compact=w<320
  const available=Math.min(sw*(compact ? .41 : .32)/sprite.width,sh*.55/sprite.desk)
  const limit=Math.floor(sw*(compact ? .41 : .34)/sprite.width)
  const pitch=Math.max(1,Math.min(Math.round(available),limit))
  const width=sprite.width*pitch, height=sprite.height*pitch
  const y=Math.round((floor()-3)*sh/h-sprite.desk*pitch)
  const margin=Math.max(0,Math.round(sw*(compact ? .195 : .17)-width/2))
  players.forEach(({plane},i)=>{
    const x=i===0 ? margin : sw-margin-width
    plane.scale.set(width/sw,height/sh,1)
    plane.position.set((2*x+width)/sw-1,1-(2*y+height)/sh,3)
  })
  for(const layer of layers) {
    // WebGL allocates immutable storage for each texture size.
    layer.map.dispose()
    layer.canvas.width=w
    layer.canvas.height=h
    layer.map.needsUpdate=true
  }
  landscape()
  paint(1)
}
resize()
// Reduced motion has no animation tick to pick up the decoded sheet.
playerSheet.addEventListener('load',()=>paint(1),{once:true})
addEventListener('resize',resize)
addEventListener('pointermove',e=>{offset=e.clientX/innerWidth*2-1})
let last=0
function animate(now) {
  if(!reduced.matches && now-last>65) {
    paint(now/1000)
    last=now
  }
  requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
