"""Compile a second, site-specific configuration of the original M0 rules.

Build-time only. The protected M0 scripts, their classic build, movement,
attacks, damage, orders and victory rules remain unchanged. Each substitution
is checked, so upstream geometry changes require an explicit compatibility test.
"""
from pathlib import Path

# Survey frame, metres. Left arch centred at (-1.35, -39.33) in Three X,Z.
# Each arch is 3.20 m wide, 10.2 m between centres. Trim 4 cm at each
# reveal for projecting stone. The short return encloses two road signs.
CHANGES = [
    ('const walls = [[-8,-1,-1.6,1], [1.6,-1,8,1], [-3,-6,-.75,-5]];',
     '''const walls = [[-3,-1.14,-1.56,1.14],[1.56,-1.14,8.64,1.14],
                 [11.76,-1.14,13,1.14],[-1.81,1.14,-1.09,2.13]];'''),
    ('const field = [-8,-26,20,30];','const field = [-3,-19,13,17];'),
    ('const court = [-5,5,5,13];','const court = [-2,5,8,13];'),
    ('const startA = [[-4,-18],[-1,-13],[0,-13],[1,-13],[2,-16],[14,-15]];',
     'const startA = [[.2,-14.6],[-.9,-9],[.2,-9],[1.3,-9],[4,-12],[10.2,-11]];'),
    ('const startB = [[-4,25],[1,20],[0,20],[-1,20],[-2,22],[14,21]];',
     'const startB = [[2.4,15.6],[1.3,13.7],[.2,13.7],[-.9,13.7],[4,15.1],[10.2,14.6]];'),
    ('const gateHalfWidth=1.6,','const gateHalfWidth=1.56,'),
    ('if (x>=-8+radius && x<=20-radius) nodes.push({x,y});',
     'if (onGround({r:radius},x,y)) nodes.push({x,y});'),
    ('const inGate=h=>Math.abs(h.x)<=gateHalfWidth && Math.abs(h.y)<=1;',
     '''const gateCenter=h=>h.x>5.1?10.2:0;
  const inGate=h=>Math.abs(h.x-gateCenter(h))<=gateHalfWidth && Math.abs(h.y)<=1.14;'''),
    ('const space=gateHalfWidth+Math.abs(h.x)', 'const space=gateHalfWidth+Math.abs(h.x-gateCenter(h))'),
    ('const slot={x:-Math.sign(h.x)*', 'const slot={x:gateCenter(h)-Math.sign(h.x-gateCenter(h))*'),
    ("const dest=[[0,10],[-1.6,8],[0,8],[1.6,8],[-3,u.side==='A'?5.8:12.2],[3.6,9]]",
     "const dest=[[3,10],[.1,8],[1.7,8],[3.3,8],[5,u.side==='A'?5.8:12.2],[6.6,9]]"),
    ('''if (u.x<10) goal={x:14,y:Math.min(u.y,-8)};
        else goal={x:14,y:4};''',
     '''if (u.y < -2 && u.x<9.4) goal={x:10.2,y:Math.min(u.y,-6)};
        else goal={x:10.2,y:4};'''),
    ('globalThis.Battle={create,step,', 'globalThis.DoubleGate={field,court,create,step,'),
]


def compile_gate(source: Path) -> str:
    code = source.read_text(encoding='utf-8')
    for previous, replacement in CHANGES:
        if code.count(previous) != 1:
            raise ValueError('Recheck the M0 geometry adapter at ' + previous)
        code = code.replace(previous, replacement)
    return code
