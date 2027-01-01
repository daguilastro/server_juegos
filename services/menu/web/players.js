import sheetUrl from './players.png'

export const sprite = {width:120, height:144, desk:128}
export const playerSheet = new Image()
playerSheet.src=sheetUrl

// Two rows per player: eight hair frames, then the layers in drawing order.
const body=0, eyesOpen=1, eyesHalf=2, eyesClosed=3, hands=4, sparkle=7
const hairFrameDuration=.25
const breathing=[0,0,-1,-1,0,0,1,1]
const buttons=[0,0,1,1,0,0,0,2,2,0]
const keyboard=[0,1,0,2,0,0,1,0,2,0,1,0]

function blink(t) {
  const phase=t%4.6
  if(phase<4.32) return eyesOpen
  if(phase<4.40 || phase>=4.52) return eyesHalf
  return eyesClosed
}

export function renderPlayer(canvas,isLeft) {
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingEnabled=false
  const {width,height}=sprite
  const row=isLeft ? 0 : 2
  const gestures=isLeft ? buttons : keyboard
  const gestureDuration=isLeft ? .22 : .12

  function layer(column,y=0,sourceRow=row+1) {
    ctx.drawImage(playerSheet,column*width,sourceRow*height,width,height,0,y,width,height)
  }

  return time=>{
    if(!playerSheet.naturalWidth) return
    const t=time+(isLeft ? 0 : 1.8)
    const lift=breathing[Math.floor(t/.4)%breathing.length]
    const gesture=gestures[Math.floor(t/gestureDuration)%gestures.length]
    ctx.clearRect(0,0,width,height)
    layer(Math.floor(t/hairFrameDuration)%8,lift,row)
    layer(body)
    layer(blink(t),lift)
    layer(hands+gesture)
    const rise=Math.floor(t%4*6)
    if(rise<18) layer(sparkle,-rise)
  }
}
