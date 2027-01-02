import numpy as np
def weights(hand,bones):
    count=len(hand.data.vertices)
    ids=np.zeros((count,4),np.int32)
    weights=np.zeros((count,4),np.float64)
    lookup={g.index:bones.index(g.name) for g in hand.vertex_groups if g.name in bones}
    for i,v in enumerate(hand.data.vertices):
        inf=sorted(((lookup[g.group],g.weight) for g in v.groups if g.weight>0 and g.group in lookup),
                   key=lambda item:-item[1])[:4]
        if not inf:raise ValueError(f'Vertex {i} has no positive influences')
        for j,(bone,w) in enumerate(inf):
            ids[i,j]=bone
            weights[i,j]=w
    total=weights.sum(axis=1,keepdims=True)
    if not np.isfinite(total).all() or not 1<=len(bones)<=64:
        raise ValueError('Invalid rig or weights')
    weights/=total
    quant=np.rint(weights*255).astype(np.int32)
    quant[:,0]+=255-quant.sum(axis=1)
    if quant.min()<0 or quant.max()>255:raise ValueError('Invalid packed weights')
    return ids,weights,quant.astype(np.uint8)
