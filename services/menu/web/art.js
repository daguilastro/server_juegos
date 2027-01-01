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
