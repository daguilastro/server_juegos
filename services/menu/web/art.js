// Pixel coordinates throughout: hard edges even on sloping hair, roofs and clouds.
export function brush(c) {
  function box(color,x,y,w=1,h=1) {
    c.fillStyle=color
    c.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function oval(color,x,y,w,h=w) {
    for(let i=-h;i<=h;i++) {
      const r=Math.round(w*Math.sqrt(1-(i/(h+.2))**2))
      box(color,x-r,y+i,2*r+1)
    }
  }
  function poly(color,...points) {
    const ys=points.filter((_,i)=>i%2)
    for(let y=Math.min(...ys);y<Math.max(...ys);y++) {
      const edges=[]
      for(let i=0;i<points.length;i+=2) {
        const j=(i+2)%points.length, a=points[i+1], b=points[j+1]
        if((a>y)!==(b>y)) edges.push(Math.round(points[i]+(points[j]-points[i])*(y-a)/(b-a)))
      }
      edges.sort((a,b)=>a-b)
      for(let i=0;i<edges.length;i+=2) box(color,edges[i],y,edges[i+1]-edges[i])
    }
  }
  function light(color,x,y,r) {
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color)
    g.addColorStop(1,color.slice(0,7)+'00')
    box(g,x-r,y-r,2*r,2*r)
  }
  function star(x,y,color,s=2) {
    box(color,x-s,y,s*2+1)
    box(color,x,y-s,1,s*2+1)
    if(s>2) box(color,x-1,y-1,3,3)
  }
  return {box,oval,poly,light,star}
}

export function logo(c) {
  const {box,star}=brush(c)
  const letters=[
    [30,27,27,30,24,24,24], [6,6,6,6,6,6,6],
    [27,27,14,4,14,27,27], [31,24,24,30,24,24,31], [24,24,24,24,24,24,31],
    [15,24,24,24,24,24,15], [24,24,24,24,24,24,31], [27,27,27,27,27,27,14], [30,27,27,30,27,27,30]
  ]
  for(const [dy,pad] of [[3,1],[1,1],[2,0],[0,0]]) {
    let x=22
    letters.forEach((rows,n)=>{
      if(n===5) x+=5
      rows.forEach((bits,y)=>{
        const color=pad?'#170e35':dy?(n<5?'#9184d2':'#b44d96'):n<5?'#fff8ef':'#ffa1d1'
        for(let i=0;i<5;i++) if(bits & (16>>i)) {
          const column=x+i*2-(n===1?3:0)
          box(color,column-pad,6+y*2+dy-pad,2+pad*2,2+pad*2)
          if(!dy && !y) box('#ffffff99',column,6,2)
        }
      })
      x+=n===1?9:12
    })
  }
  for(const [x,y] of [[11,14],[142,13]]) {
    star(x,y,'#ffdf88',4)
    star(x+5,y-8,'#fff3cf',1)
    star(x-5,y+7,'#f98acb',1)
  }
}

export function player(c,pink,t) {
  const {box:b,oval:o,poly:p,light,star}=brush(c)
  const ink='#150e32', skin='#ffd5b6', shade='#e98993'
  const [hair,dark,mid,shine,shirt,fold,trim]=pink?
    ['#ff87b8','#9c426f','#da548f','#ffd4d5','#8968dc','#503888','#ffabeb']:
    ['#4b53a1','#23204e','#32316d','#8e99ec','#249dba','#205581','#71f8ed']
  const bob=Math.round(Math.sin(t*2+(pink?0:2)))
  c.save()
  c.translate(0,bob)
  // Hoodie, back hair and sleeves
  if(pink) {
    o(ink,-13,9,23,30);o(dark,-13,9,21,28)
    o(mid,-28,15,7,17);o(hair,-31,15,3,11)
  }
  o(ink,0,39,23,23);o(fold,0,39,21,21)
  b(ink,-18,49,36,26);b(fold,-16,49,32,26)
  b(shirt,-7,50,20,25)
  o(shirt,4,39,16,19);o(ink,-13,32,11,12);o(shirt,-12,32,10,10)
  b(trim,-18,26,5,2);b(fold,-21,35,5,3)
  // Head and shadow
  o(ink,-1,-4,29,27);o(dark,-1,-4,27,25)
  o(hair,-1,-7,27,22)
  o(ink,5,5,22,19);o(shade,5,5,21,18);o(skin,6,7,20,15)
  b('#ffefce',4,20,10)
  for(const x of [-5,14]) {
    o('#ff94a0',x+2,13,4,2)
    b('#ffded2',x,12,1,2);b('#ffded2',x+2,12,1,2)
    if((t+(pink?0:1.5))%4<.18) {
      b(ink,x,9,7,2)
    } else {
      o(ink,x+3,7,3,5);b(ink,x-1,2,7,2)
      b(pink?'#a44989':'#267b9b',x+1,8,5,3)
      b(pink?'#ff94c0':'#6bf3ee',x+2,10,3,2)
      b('#fff',x+1,4,3,3);b('#fff',x+5,8)
    }
  }
  b(ink,7,14,2);b(ink,9,13);b(ink,10,14,2)
  // Uneven bangs and highlights
  p(dark,-23,-9,17,-19,27,-7,28,4,19,-4,18,0,9,-5,10,1,2,-3,-7,0,-5,-5,-14,9,-18,5,-19,18,-25,6)
  p(hair,-25,-10,14,-20,26,-8,27,1,17,-8,18,-3,6,-10,8,-2,1,-6,-5,-3,-3,-9,-15,5,-16,0,-20,13,-25,3)
  p(mid,-19,-14,-18,-7,-23,2,-23,-7)
  p(mid,2,-16,5,-10,13,-6,8,-12)
  b(shine,-16,-18,7,3);b(shine,-11,-20,6,3);b(shine,-3,-20,3,2)
  b(shine,13,-17,4,2);b(shine,17,-15,4,2)
  if(!pink) {
    p(hair,-15,-21,-18,-33,-7,-28,4,-36,3,-28,18,-28,16,-22,28,-20,20,-14)
    b(shine,2,-26,5);b(shine,-12,-23,4)
  }
  // Headphones
  o(ink,-23,-1,9,13);o(fold,-23,-1,8,11)
  b(ink,-26,-14,5,7);b(trim,-26,-14,3,6)
  for(let i=0;i<=20;i++) {
    const y=-11-Math.round(Math.sqrt(1-((20-i)/20)**2)*19)
    b(ink,i-25,y-2,4,5);b(trim,i-25,y,3,2)
  }
  o(ink,-26,0,7,10);o(shirt,-26,0,6,9)
  o(fold,-26,0,5,7);star(-26,0,trim,3)
  if(pink) {
    for(const x of [-23,11]) {
      p(ink,x,-17,x-1,-39,x+15,-27)
      p(shirt,x+2,-20,x+1,-36,x+12,-27)
      p(trim,x+4,-23,x+3,-32,x+9,-27)
    }
    star(-13,-6,'#ffed93',3)
    b('#fff3c9',-8,-10,4,2)
  }
  c.restore()
  o(ink,-7,43,12,8);o(shirt,-7,43,10,6)
  b(trim,-12,39,5)
  if(pink) {
    const y=29+Math.round(Math.sin(t*3))
    b(ink,0,y,36,18);b('#50428b',2,y+2,32,14)
    b('#61e8e8',1,y+1,7,15);b('#f46a98',28,y+1,7,15)
    b(ink,3,y+4,3,3);b(ink,30,y+4,3,3)
    b('#8573c0',9,y+2,18,2);star(18,y+9,'#fff5cd',3)
    for(const x of [1,35]) {
      o(ink,x,y+11,5,6);o(shade,x,y+11,4,5);o(skin,x,y+10,4,4)
      b(skin,x-1,y+4+bob,3,4)
    }
    light('#75fffc39',14,26,22)
  } else {
    o(skin,3,44+bob,5,4)
    b(ink,1,47,53,5);b('#877cca',3,48,50,2)
    p(ink,9,48,17,19,57,19,49,48)
    p('#6967ba',11,47,18,21,55,21,48,47)
    p('#49438b',12,46,53,23,47,46)
    b('#c6adff',19,21,35)
    star(33,34,'#9ffaff',5);star(38,29,'#fff',1)
    light('#5dfdff40',10,25,29)
  }
}
