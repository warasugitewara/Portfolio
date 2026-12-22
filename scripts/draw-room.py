"""Draws the home page room (480x256 pixel art, night and day) and the cat's
frames for the 404 and error pages.

    python scripts/draw-room.py        # needs Pillow

Object positions used by the page live in public/data/room.json. Move both
together: `box` there is [x, y, width, height] in this drawing's pixels.
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "src/assets/room"
W,H=480,256
ASLEEP={'tail':200,'eyes':0,'ear':0,'mouth':0}
def draw(day,pose=ASLEEP,unplugged=None):
    # unplugged: None for the normal room, else frame 0 or 1 of the error page
    random.seed(7); c=lambda n,d:d if day else n
    im=Image.new('RGB',(W,H),'#000'); d=ImageDraw.Draw(im); R=lambda x,y,x2,y2,f:d.rectangle((x,y,x2,y2),fill=f)
    rgb=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5)); px=im.load()
    for y in range(196):
        for x in range(W):
            j=((x+y)%2)*6
            if day:
                q=(x-150)*.55-(y-20)*.8+j; k='#f7d9bd' if 0<q<95 and y>30 else '#eec6a8'
            else:
                q=math.hypot((x-449)/1.3,y-100)+j; k='#7a4c68' if q<44 else '#5c3f66' if q<86 else '#41315f' if q<140 else '#2a2350'
            px[x,y]=rgb(k)
    R(0,190,W,196,c('#1f1a40','#c98f76'))
    R(0,196,W,H,c('#4a3148','#b77a56'))
    for y in range(204,H,12): R(0,y,W,y,c('#38243c','#9c6243'))
    for i,y in enumerate(range(196,H,12)):
        for x in range((i*37)%70,W,70): R(x,y,x,y+11,c('#38243c','#9c6243'))
    # window
    fr=c('#17143a','#8a5a48'); R(20,14,136,104,fr)
    for y,n,dd in((18,'#16264f','#7cc4ef'),(38,'#1b3263','#97d2f3'),(58,'#26467d','#b6e1f7'),(76,'#355c93','#d3eefa')): R(24,y,132,100,c(n,dd))
    if not day:
        for _ in range(20): R(*(lambda x,y:(x,y,x,y))(random.randint(26,130),random.randint(20,50)),'#c4d4f2')
        d.ellipse((104,24,118,38),fill='#f3ecd2'); d.ellipse((108,22,121,35),fill='#16264f')
    else:
        d.ellipse((104,22,118,36),fill='#fff3b0')
        for x,y in((34,30),(66,40)): R(x,y,x+20,y+4,'#fff'); R(x+5,y-3,x+14,y,'#fff')
    m=c('#7f9fca','#a9c6e4'); s=c('#dfeaf8','#ffffff')
    d.polygon([(24,86),(44,66),(60,79),(82,58),(106,82),(132,70),(132,100),(24,100)],fill=m)
    d.polygon([(44,66),(52,73),(47,72),(43,76),(37,73)],fill=s); d.polygon([(82,58),(93,69),(86,67),(80,72),(72,68)],fill=s)
    for x,h in((28,9),(54,12),(74,8),(98,13),(118,9)):
        R(x,98-h,x+11,98,c('#3a2f55','#a85a4a')); d.polygon([(x-2,98-h),(x+5,92-h),(x+13,98-h)],fill=s); R(x+4,92,x+6,95,c('#ffce6b','#5b3a40'))
    R(24,95,132,100,s)
    R(77,18,79,100,fr); R(24,58,132,59,fr); R(14,104,142,110,c('#7a5a78','#c98a6a')); R(18,102,138,104,s if not day else '#e9b08a')
    # curtain
    for x in range(138,154,4): R(x,10,x+3,132,c('#8a3f5e','#d9705f') if (x//4)%2 else c('#74324f','#c05a50'))
    R(8,8,160,11,c('#c08a5a','#8a5a48'))
    # voxel block on the sill
    R(114,84,132,102,'#8a5a3c'); R(114,84,132,89,'#5fb85a'); R(114,84,132,85,'#8fdb7a')
    for x,y in((116,90),(122,90),(128,90)): R(x,y,x+2,y+1,'#5fb85a')
    for x,y in((117,95),(125,93),(121,99),(129,98)): R(x,y,x+2,y+1,'#6e452d')
    w1,w2,w3,w4=c('#b9774a','#d99a62'),c('#dc9c63','#f3bd85'),c('#7c4a37','#a8683f'),c('#8f5840','#bd7a4c')
    # low bench
    R(16,160,160,166,w1); R(16,160,160,161,w2); R(16,166,160,168,w3); R(22,169,28,222,w3); R(148,169,154,222,w3); R(22,206,154,210,w4)
    # 3D printer
    R(34,156,96,160,'#23212f'); R(40,116,43,156,'#4b4a63'); R(87,116,90,156,'#4b4a63'); R(40,114,90,117,'#5d5b7a'); R(40,130,90,132,'#7d7b9c')
    R(60,126,70,137,'#23212f'); R(63,137,67,140,'#ff8a3d'); R(46,153,84,155,'#8d8bb0'); R(56,146,76,152,'#6fd3a8'); R(56,141,66,146,'#6fd3a8'); d.ellipse((58,104,72,113),fill='#e4584a'); R(63,107,67,110,'#23212f')
    # toolbox, cable coil, torch
    R(108,142,146,160,'#d1443c'); R(108,142,146,144,'#ef6f5f'); R(108,150,146,151,'#8f2a2c'); R(119,136,135,138,'#3a3850'); R(119,138,121,142,'#3a3850'); R(133,138,135,142,'#3a3850'); R(124,148,130,153,'#ffd86b')
    for r,f in((13,'#ffd23f'),(10,'#d9a51e'),(7,'#ffd23f'),(4,w4)): d.ellipse((52-r,193-r,52+r,193+r),fill=f)
    R(92,176,102,206,'#3d8f7a'); R(92,176,94,206,'#5fbfa3'); R(95,171,99,176,'#c9c7dc'); R(110,182,119,206,'#b8433f'); R(110,182,112,206,'#e0675d'); R(113,177,116,182,'#c9c7dc'); d.line([(97,172),(106,168),(114,177)],fill='#23212f')
    # wall shelf, switch, figure
    R(184,46,334,49,w1); R(184,46,334,46,w2); R(184,50,334,51,w3); R(192,52,195,58,w3); R(323,52,326,58,w3)
    R(198,35,272,45,'#3f6f8a'); R(198,35,272,36,'#6fa8c2')
    for k in range(9): R(203+k*7,39,206+k*7,42,'#14202e')
    R(292,28,312,40,'#e8e4f2'); R(292,28,312,29,'#fff'); R(295,32,309,37,'#23213a'); R(298,33,300,35,'#8fe8ff'); R(304,33,306,35,'#8fe8ff'); R(301,23,302,28,'#b8b3cc'); R(300,21,303,23,'#ff8a3d'); R(296,40,308,45,'#c9c3dc'); R(289,33,291,37,'#b8b3cc'); R(313,33,315,37,'#b8b3cc')
    for x,f,e in((209,'#ffb13d',66),(255,'#ff6f91',66),(301,'#6fd3ff',78)): R(x,52,x,e,f)
    # main bench: visible top surface
    R(172,152,474,164,w1)
    for y in(155,159): R(172,y,474,y,c('#ad6d43','#cf8f58'))
    R(172,152,474,152,w2); R(172,164,474,170,w3); R(172,164,474,164,w2)
    R(178,171,185,234,w3); R(461,171,468,234,w3); R(178,212,468,216,w4)
    def pc(x,w,h,b,e,k):
        y=155-h; R(x-1,154,x+w+2,157,c('#8a5436','#b87a48')); R(x,y,x+w,154,b); R(x,y,x+w,y+1,e); R(x,y,x+1,154,e); R(x+w-2,y,x+w,154,'#16142a')
        R(x+5,y+6,x+w-6,y+10,'#0c0a18'); R(x+5,y+8,x+w-14,y+8,'#34325a'); R(x+w-10,y+14,x+w-7,y+17,'#8fe8ff')
        if k:
            for q in range(y+52,150,3): R(x+6,q,x+w-7,q,'#100e20')
        else:
            for q in range(x+6,x+w-7,4): R(q,y+44,q+1,148,'#23232f')
        R(x+6,y+38,x+10,y+39,'#8d8bb0')
    pc(190,38,88,'#302f47','#5f5d86',1); pc(236,38,88,'#302f47','#5f5d86',1); pc(282,36,76,'#50546b','#878cab',0)
    # headphones on a hook
    R(357,48,361,50,c('#c08a5a','#8a5a48')); d.arc((346,50,372,78),180,360,fill='#23213a',width=3); R(344,63,350,77,'#23213a'); R(368,63,374,77,'#23213a'); R(350,65,352,75,'#ff8a3d'); R(366,65,368,75,'#ff8a3d')
    # monitor
    R(338,86,424,140,'#1b1930'); R(338,86,424,87,'#4b4a63'); R(342,90,420,135,'#10243a'); R(376,141,386,150,'#2b2a3e'); R(364,150,398,153,'#2b2a3e')
    R(342,90,420,94,'#2f4f78'); R(344,91,345,92,'#ff6f61'); R(348,91,349,92,'#ffd86b'); R(352,91,353,92,'#7dffb0')
    for i,(x,l,f) in enumerate(((0,14,'#7dffb0'),(0,34,'#cfe0f5'),(5,24,'#ffb1cf'),(5,40,'#cfe0f5'),(5,18,'#ffd86b'),(0,28,'#cfe0f5'),(0,10,'#7dffb0'))): R(346+x,98+i*5,346+x+l,99+i*5,f)
    R(394,112,417,132,'#2f8f6a'); R(394,124,417,132,'#8a5a3c'); R(399,118,404,124,'#ffd86b'); R(408,115,413,124,'#e4584a')
    # split keyboard on the bench
    for x0,sg in((342,1),(376,-1)):
        R(x0,154,x0+28,163,'#e9e4f2'); R(x0,163,x0+28,164,'#a39cbd')
        for r in range(3):
            for k in range(7): R(x0+1+k*4,155+r*3,x0+3+k*4,156+r*3,'#5b5680' if (k+r)%5 else '#ff8a3d')
    R(410,155,416,162,'#e9e4f2')
    # lamp
    R(436,154,462,157,'#e8c15a'); R(448,108,450,154,'#c79a3e'); d.polygon([(434,108),(464,108),(457,86),(441,86)],fill=c('#ffd86b','#e9b44c')); R(434,107,464,108,c('#fff6d0','#c98f2e')); R(441,86,457,87,c('#fff0b8','#f6cd77'))
    if not day: R(444,109,454,111,'#fffbe6')
    # mug
    R(424,143,432,153,'#e9e4f2'); R(433,145,435,150,'#e9e4f2'); R(433,147,433,148,w1); R(424,145,432,146,'#6fa8c2')
    # under the bench
    R(196,188,228,211,'#1c1a2c'); R(196,188,228,189,'#3a3850'); R(201,193,214,200,'#7fe3a4'); R(219,194,223,198,'#ffd86b')
    R(328,186,376,211,'#a8703f'); R(348,186,354,211,'#d6a468'); R(328,186,376,187,'#c98e58')
    R(392,196,424,211,'#e9e4f2'); R(395,199,421,207,'#23213a'); R(424,200,430,203,'#8d8bb0'); R(386,200,392,203,'#8d8bb0')
    # rug
    d.ellipse((206,224,362,252),fill=c('#74324f','#c05a50')); d.ellipse((216,227,352,249),fill=c('#8a3f5e','#d9705f')); d.ellipse((232,230,336,246),outline=c('#a85678','#eb9382'))
    if unplugged is not None:
        # HP-2's cable is gone from the shelf, the lights are red, the cable end is on the rug
        for y in range(52,67): R(255,y,255,y,px[253,y])
        for x,y,n in((190,67,8),(236,67,8),(282,79,5)):
            for k in range(n): R(x+6+k%5*5,y+22+k//5*6,x+8+k%5*5,y+24+k//5*6,'#ff5a4d' if (k+unplugged)%2 else '#6b2a3c')
        e=318+unplugged*8
        d.line([(334,164),(336,190),(330,212),(e+4,222),(e,232)],fill='#ff6f91',width=2); R(e-2,231,e+2,236,'#e9e4f2'); R(e-1,237,e+1,238,'#ffd86b')
    # cat (loaf) on the rug
    f,sh,ln='#efe9f1','#cbc1d6','#4a3148'; ear=pose['ear']
    d.ellipse((258,216,306,241),fill=f); R(262,232,302,240,f); d.arc((246,222,276,242),70,pose['tail'],fill=sh,width=4); R(268,238,300,240,sh)
    d.ellipse((288,207,311,228),fill=f); d.polygon([(289,212),(291,201),(299,208)],fill=f); d.polygon([(301,208),(308+ear*3,201+ear*2),(310,212)],fill=f); R(292,205,293,208,'#f2a7b8'); R(306+ear,205+ear,307+ear,208,'#f2a7b8')
    for x in(294,303):
        if pose['eyes']: R(x+1,215,x+2,218,ln)
        else: R(x,217,x+3,217,ln); R(x-1,216,x-1,216,ln); R(x+4,216,x+4,216,ln)
    R(299,220,300,220+pose['mouth']*2,'#e58a9c'); R(262,218,270,221,'#b9a9c8'); R(276,216,283,219,'#b9a9c8'); R(296,208,303,209,'#b9a9c8')
    if unplugged is not None: y=227+unplugged*5; R(302,y,315+unplugged*4,y+4,f); R(313+unplugged*4,y,315+unplugged*4,y+4,sh)
    return im
# Frames of the 404 cat, top to bottom. The order is used by the keyframes in room.css.
CAT = [
    ASLEEP,
    {**ASLEEP, "tail": 222},
    {**ASLEEP, "tail": 180},
    {**ASLEEP, "eyes": 1},
    {**ASLEEP, "eyes": 1, "ear": 1},
    {**ASLEEP, "eyes": 1, "mouth": 1},
]
CAT_BOX = (172, 192, 362, 256)
UNPLUGGED_BOX = (172, 60, 432, 256)


def save(im, name):
    im.resize((im.width * 4, im.height * 4), Image.Resampling.NEAREST).save(OUT / name, optimize=True)


def sheet(frames, box):
    w, h = box[2] - box[0], box[3] - box[1]
    out = Image.new("RGB", (w, h * len(frames)))
    for i, frame in enumerate(frames):
        out.paste(frame.crop(box), (0, i * h))
    return out


for name, day in (("night", False), ("day", True)):
    save(draw(day), f"room-{name}.png")
    save(sheet([draw(day, pose) for pose in CAT], CAT_BOX), f"cat-{name}.png")
    awake = {**ASLEEP, "eyes": 1}
    save(sheet([draw(day, awake, i) for i in (0, 1)], UNPLUGGED_BOX), f"unplugged-{name}.png")
