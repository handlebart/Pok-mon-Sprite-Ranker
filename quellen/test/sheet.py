import sys;from PIL import Image
ids=[int(x) for x in sys.argv[1].split(',')];out=sys.argv[2]
S=200;rows=[]
for id in ids:
  for r in range(2):
    row=Image.new('RGB',(S*3,S),(20,20,24))
    for k,src in enumerate(['art','px','3d']):
      try:i=Image.open(os.path.join(SHOTS,f'st/{id}_{r}_{src}.png')).convert('RGB');i=i.resize((S,S));row.paste(i,(k*S,0))
      except Exception as e:pass
    rows.append(row)
# zwei Spalten-Blöcke
half=(len(rows)+1)//2;o=Image.new('RGB',(S*6+10,S*half),(0,0,0))
for k,r in enumerate(rows):o.paste(r,((k//half)*(S*3+10),(k%half)*S))
o.save(out)
