import bpy, math, json, random
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1];GAME=ROOT.parents[1]/'HamamBocegiFitiFiti';RES=GAME/'Assets/_Game/Resources'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,color,rough=.8):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=m.diffuse_color;bs.inputs['Roughness'].default_value=rough;return m
sand=mat('Sidewalk',(.57,.52,.41));road=mat('Road asphalt',(.13,.15,.15));cream=mat('Limestone',(.80,.74,.59));glass=mat('Night window',(.10,.20,.21),.35);wood=mat('Petrol shop trim',(.04,.19,.18));terracotta=mat('Tile roof',(.42,.16,.07));black=mat('Street iron',(.035,.045,.04));green=mat('Tree leaves',(.18,.30,.10));trunk=mat('Tree bark',(.22,.12,.05));orange=mat('HBA orange',(.97,.30,.04));white=mat('Road paint',(.87,.82,.67));pal=[mat('Plaster '+str(i),c) for i,c in enumerate([(.60,.31,.15),(.68,.61,.36),(.35,.49,.43),(.67,.48,.30),(.43,.52,.48),(.68,.63,.50)])]
def P(v):return (v[0],-v[2],v[1])
def box(name,pos,size,material,bevel=0):
 x,y,z=size[0]/2,size[2]/2,size[1]/2
 verts=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);mesh.materials.append(material)
 o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.location=P(pos)
 if bevel:md=o.modifiers.new('Edges','BEVEL');md.width=bevel;md.segments=1
 return o
vehicle_records=[]
def imported(file,name,pos,rotation=0,height=None,length=None):
 before=set(bpy.data.objects);bpy.ops.import_scene.fbx(filepath=str(RES/file),use_anim=False);objs=[o for o in bpy.data.objects if o not in before and o.type=='MESH']
 root=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(root)
 from mathutils import Matrix
 bpy.context.view_layer.update()
 worlds={o:o.matrix_world.copy() for o in objs}
 baked=[]
 for o in objs:
  mesh=o.data.copy();mesh.transform(worlds[o])
  clean=bpy.data.objects.new(o.name+' baked',mesh);bpy.context.collection.objects.link(clean);clean.parent=root;baked.append(clean)
 for o in objs:bpy.data.objects.remove(o,do_unlink=True)
 objs=baked
 if length:
  for o in objs:
   if o.name.startswith('wheel'):
    center=sum((v.co.x for v in o.data.vertices))/len(o.data.vertices)
    o.location.x+=.35 if center>0 else -.35
 bpy.context.view_layer.update()
 points=[o.matrix_world@Vector(c) for o in objs for c in o.bound_box]
 lo=Vector(tuple(min(p[i] for p in points) for i in range(3)));hi=Vector(tuple(max(p[i] for p in points) for i in range(3)))
 if length:
  extent=hi-lo;scale=min(length/max(extent.x,extent.y,.001),2.05/max(min(extent.x,extent.y),.001))
  # Center the actual visible mesh, then place the lowest wheel exactly on the road.
  offset=Vector((-(lo.x+hi.x)/2,-(lo.y+hi.y)/2,-lo.z))
  for o in objs:o.location+=offset
  root.scale=(scale,)*3
  if extent.x>extent.y:rotation+=math.pi/2
 elif height:root.scale=(height/max(hi.z-lo.z,.001),)*3
 root.location=P(pos);root.rotation_euler.z=rotation
 bpy.context.view_layer.update()
 if length:
  points=[o.matrix_world@Vector(c) for o in objs for c in o.bound_box];minimum=min(p.z for p in points)
  root.location.z+=pos[1]-minimum
  bpy.context.view_layer.update()
  minimum=min((o.matrix_world@Vector(c)).z for o in objs for c in o.bound_box)
  vehicle_records.append({'file':file,'ground_y':round(minimum,5),'expected_ground_y':pos[1],'target_length':length,'lane_x':pos[0]})
 return root
box('Town ground',(0,-.18,0),(62,.25,70),sand)
box('Main road',(0,-.025,0),(7,.06,61),road)
box('Cross street',(0,-.02,0),(52,.065,7),road)
for side in [-1,1]:
 box('Raised sidewalk',(side*4.1,.07,0),(1.3,.18,61),cream)
 box('Cross sidewalk',(0,.07,side*4.1),(52,.18,1.3),cream)
 for z in range(-29,31,3):
  if abs(z)>5:box('Sidewalk joint',(side*4.1,.168,z),(1.3,.006,.025),sand)
for z in range(-27,29,4):
 if abs(z)>4:box('Center lane marking',(0,.018,z),(.09,.008,1.4),white)
for z in [-4.8,4.8]:
 for x in [-2.7,-1.8,-.9,0,.9,1.8,2.7]:box('Crosswalk',(x,.02,z),(.45,.01,1.1),white)
# Each block is an authored web adaptation of HBA's shop-front and neighborhood palette.
buildings=[]
for side in [-1,1]:
 for j,z in enumerate([-24,-17,-10,10,17,24]):
  x=side*(7.8+(j%2)*.25);w=5.7;depth=5.5;floors=2+(j+int(side>0))%3;height=3.2+floors*2.5;color=pal[(j+int(side>0)*2)%len(pal)]
  box('Apartment block',(x,height/2,z),(depth,height,w),color,.07)
  box('Roof rim',(x,height+.12,z),(depth+.30,.22,w+.3),cream)
  box('Roof tiles',(x,height+.28,z),(depth-.15,.12,w-.15),terracotta)
  box('Base stone',(x,.40,z),(depth+.08,.8,w+.05),sand)
  # Window frames and recessed, dark panes face the street.
  face_x=x-side*(depth/2+.035)
  for floor in range(floors):
   y=4.15+floor*2.5
   for dz in [-1.65,0,1.65]:
    box('Window frame',(face_x,y,z+dz),(.09,1.5,1.05),cream)
    box('Window glass',(face_x-side*.055,y,z+dz),(.025,1.27,.85),glass)
    box('Window mullion',(face_x-side*.075,y,z+dz),(.025,1.27,.035),wood)
   if floor%2==0:
    box('Balcony slab',(face_x-side*.37,y-.85,z),(.84,.13,2.6),cream)
    box('Balcony rail',(face_x-side*.73,y-.39,z),(.045,.065,2.5),black)
    for dz in [-1.2,-.6,0,.6,1.2]:box('Balcony bars',(face_x-side*.73,y-.62,z+dz),(.04,.52,.035),black)
  root=imported('ProductionSlice/CornerShopFacade.fbx','Original HBA shop façade',(face_x-side*.035,0,z),rotation=(-math.pi/2 if side<0 else math.pi/2))
  # Shop canvas awning and alternating stripes.
  awning=box('Shop awning',(face_x-side*.5,2.78,z),(.95,.12,4.8),wood);awning.rotation_euler.y=side*.13
  for k in range(8):
   if k%2==0:box('Awning stripe',(face_x-side*.5,2.85,z-2.1+k*.6),(.96,.02,.30),cream)
  for floor in range(floors):
   y=4.15+floor*2.5
   for dz in [-1.6,0,1.6]:
    back=x+side*(depth/2+.04)
    box('Rear window frame',(back,y,z+dz),(.08,1.3,1.0),cream)
    box('Rear glass',(back+side*.05,y,z+dz),(.025,1.08,.78),glass)
   for end in [-1,1]:
    for dx in [-1.45,0,1.45]:
     box('Side window frame',(x+dx,y,z+end*(w/2+.04)),(.95,1.35,.08),cream)
     box('Side glass',(x+dx,y,z+end*(w/2+.09)),(.74,1.12,.025),glass)
  buildings.append({'x':x,'z':z,'height':height})
# Originals from the game's roadside kit, not placeholder poles or cars.
for side in [-1,1]:
 for z in [-22,-10,10,22]:
  imported('Props/Roads/light-curved.fbx','HBA street light',(side*3.9,.17,z),rotation=(math.pi if side>0 else 0),height=4.7)
imported('Props/Roads/road-sign-stop.fbx','HBA stop sign',(3.8,.17,5.5),height=2.1)
imported('Props/Roads/dumpster.fbx','HBA dumpster',(-4,.17,-15),height=1.2)
imported('Props/Roads/construction-cone.fbx','HBA cone',(2.9,.03,12),height=.65)
for file,pos,rot in [('taxi.fbx',(-2,.02,15),0),('delivery.fbx',(2,.02,-15),math.pi),('sedan.fbx',(-2,.02,-24),0)]:
 imported('Vehicles/'+file,'HBA '+file,pos,rotation=rot,length=4.8 if file=='delivery.fbx' else 4.2)
for x,z in [(-4.1,20),(4.1,-19),(-4.1,-4.8),(4.1,7.8)]:
 bpy.ops.mesh.primitive_cylinder_add(vertices=10,radius=.13,depth=1.7,location=P((x,.95,z)));bpy.context.object.data.materials.append(trunk)
 for dx,dy,dz,r in [(0,2.3,0,.85),(.45,2.0,.1,.62),(-.4,2.0,-.12,.68)]:
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=P((x+dx,dy,z+dz)));bpy.context.object.data.materials.append(green)
# A few distant roof silhouettes keep aerial composition complete.
for side in [-1,1]:
 for z in [-20,-9,10,21]:
  x=side*17
  box('Distant apartment',(x,3.6,z),(7,7.2,7),pal[int(z)%6],.05)
  box('Distant roof rim',(x,7.3,z),(7.2,.18,7.2),cream)
  for floor in [1.6,3.7,5.8]:
   for offset in [-2.1,0,2.1]:
    for edge in [-1,1]:
     box('Distant front window',(x+edge*3.54,floor,z+offset),(.06,1.2,.9),cream)
     box('Distant front glass',(x+edge*3.58,floor,z+offset),(.025,1.0,.72),glass)
     box('Distant side window',(x+offset,floor,z+edge*3.54),(.9,1.2,.06),cream)
     box('Distant side glass',(x+offset,floor,z+edge*3.58),(.72,1.0,.025),glass)
# Flatten only this generated web scene, then combine static meshes by material.
meshes=[o for o in bpy.data.objects if o.type=='MESH']
bpy.context.view_layer.update()
from mathutils import Matrix
worlds={o:o.matrix_world.copy() for o in meshes}
for o in meshes:
 o.data=o.data.copy();o.data.transform(worlds[o]);o.parent=None
 o.matrix_parent_inverse=Matrix.Identity(4);o.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update()
bpy.ops.object.select_all(action='DESELECT')
for o in meshes:o.select_set(True)
bpy.context.view_layer.objects.active=meshes[0]
bpy.ops.object.convert(target='MESH')
for o in [o for o in bpy.data.objects if o.type=='MESH']:
 world=o.matrix_world.copy();o.parent=None;o.matrix_world=world
for o in list(bpy.data.objects):
 if o.type=='EMPTY':bpy.data.objects.remove(o,do_unlink=True)
groups={}
for o in [o for o in bpy.data.objects if o.type=='MESH']:
 if o.name.startswith(('body','wheel','door')):continue
 if len(o.data.materials)!=1:continue
 m=o.data.materials[0];shader=m.node_tree.nodes.get('Principled BSDF') if m.use_nodes else None
 color=tuple(round(c,4) for c in (shader.inputs['Base Color'].default_value if shader else m.diffuse_color))
 images=tuple(n.image.filepath for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image) if m.use_nodes else ()
 key=(color,images,round(shader.inputs['Roughness'].default_value,3) if shader else .5)
 groups.setdefault(key,[]).append(o)
for objects in groups.values():
 if len(objects)<2:continue
 bpy.ops.object.select_all(action='DESELECT')
 canonical=objects[0].data.materials[0]
 for o in objects:o.data.materials[0]=canonical;o.select_set(True)
 bpy.context.view_layer.objects.active=objects[0];bpy.ops.object.join()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models/hba-neighborhood.glb'),export_format='GLB',use_selection=True,export_apply=True,export_animations=False,export_yup=True,export_meshopt_compression_enable=True)
meta={'type':'HBA web neighborhood adaptation; not a literal full game-map export','sources':['ProductionSlice/CornerShopFacade.fbx','Props/Roads/light-curved.fbx','Props/Roads/road-sign-stop.fbx','Props/Roads/dumpster.fbx','Props/Roads/construction-cone.fbx','Vehicles/taxi.fbx','Vehicles/delivery.fbx','Vehicles/sedan.fbx'],'bytes':(ROOT/'public/models/hba-neighborhood.glb').stat().st_size,'buildings':buildings,'vehicles':vehicle_records}
(ROOT/'public/models/neighborhood-manifest.json').write_text(json.dumps(meta,indent=2),encoding='utf8');print(json.dumps({'bytes':meta['bytes'],'buildings':len(buildings)}))
