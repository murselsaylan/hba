import bpy, math, json
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
GAME=ROOT.parents[1]/'HamamBocegiFitiFiti'
ASSETS=GAME/'Assets/_Game/Resources/ProductionSlice'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(n,c,metal=0,rough=.45):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*c,1);bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough;return m
orange=mat('HBA amber enamel',(.94,.31,.035),.2,.3);brown=mat('Chitin',(.26,.09,.025),.08,.38);dark=mat('Dark chitin',(.08,.028,.015),.05,.48)
black=mat('Graphite',(.022,.026,.027),.05,.6);chrome=mat('Brushed alloy',(.45,.48,.47),.75,.27);cream=mat('Warm white',(.92,.89,.78),.05,.4);navy=mat('Kurye shorts',(.035,.065,.11));green=mat('Delivery box',(.07,.29,.18),.1,.45)
white=mat('Eye white',(1,.97,.88),0,.25);eye=mat('Pupil',(.012,.008,.004),0,.1);light=mat('Headlamp',(.98,.80,.40),.1,.23)
def P(v):return Vector((v[0],-v[2],v[1]))
def finish(o,n,m):
 o.name=n;o.data.materials.clear();o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def sphere(n,pos,size,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,location=P(pos));o=bpy.context.object;o.scale=(size[0]/2,size[2]/2,size[1]/2);return finish(o,n,m)
def box(n,pos,size,m,bevel=.035):
 bpy.ops.mesh.primitive_cube_add(size=1,location=P(pos));o=bpy.context.object;o.dimensions=(size[0],size[2],size[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  mod=o.modifiers.new('Soft edge','BEVEL');mod.width=bevel;mod.segments=3
  mod=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return finish(o,n,m)
def rod(n,a,b,r,m):
 a=P(a);b=P(b);d=b-a;bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=r,depth=d.length,location=(a+b)/2);o=bpy.context.object;o.rotation_mode='QUATERNION';o.rotation_quaternion=Vector((0,0,1)).rotation_difference(d.normalized());return finish(o,n,m)
def authored(file,n,pos=None,size=None,m=None):
 before=set(bpy.data.objects)
 if file.endswith('.obj'):bpy.ops.wm.obj_import(filepath=str(ASSETS/file))
 else:bpy.ops.import_scene.fbx(filepath=str(ASSETS/file),use_anim=False)
 meshes=[o for o in bpy.data.objects if o not in before and o.type=='MESH']
 bpy.ops.object.select_all(action='DESELECT')
 for o in meshes:o.select_set(True)
 bpy.context.view_layer.objects.active=meshes[0]
 if len(meshes)>1:bpy.ops.object.join()
 o=bpy.context.object;o.name=n
 if size:
  bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
  bounds=[Vector(v) for v in o.bound_box];center=sum(bounds,Vector())/8
  for v in o.data.vertices:v.co-=center
  o.location=(0,0,0);o.dimensions=(size[0],size[2],size[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if pos:o.location=P(pos)
 if m:finish(o,n,m)
 return o
# Original authored motorcycle parts, positioned from BikeVisual's coordinate system.
for z in (.76,-.68):
 o=authored('RetroTire.fbx','Front tire' if z>0 else 'Rear tire',pos=(0,.333,z),m=black)
 for x in (-.085,.085):
  a=(x,.333,z);b=(x+(.018 if x>0 else -.018),.333,z);rod('Wheel alloy',a,b,.225,chrome)
  rod('Wheel hub',(x-.01,.333,z),(x+.01,.333,z),.075,black)
 for angle in range(0,360,45):
  y=.333+math.sin(math.radians(angle))*.19;zz=z+math.cos(math.radians(angle))*.19
  rod('Spoke',(.10,.333,z),(.10,y,zz),.009,chrome)
rod('Chassis',(0,.48,-.68),(0,.85,.43),.055,black)
rod('Engine mount',(0,.43,-.34),(0,.69,.26),.12,chrome)
for s in (-1,1):
 rod('Front fork',(s*.115,.34,.76),(s*.115,1.12,.54),.032,chrome)
 rod('Rear suspension',(s*.16,.34,-.68),(s*.16,.85,-.38),.025,chrome)
 rod('Handlebar',(0,1.22,.54),(s*.34,1.24,.55),.021,chrome)
 rod('Grip',(s*.25,1.24,.55),(s*.38,1.24,.55),.029,black)
 rod('Mirror stem',(s*.27,1.24,.55),(s*.34,1.48,.56),.012,chrome)
 sphere('Mirror',(s*.34,1.48,.56),(.13,.075,.035),black)
 sphere('Mirror glass',(s*.34,1.48,.585),(.105,.052,.01),chrome)
 rod('Footrest',(0,.45,-.02),(s*.30,.45,-.02),.025,black)
 rod('Exhaust',(s*.20,.48,-.15),(s*.20,.45,-.76),.045,chrome)
box('Engine',(0,.55,-.10),(.30,.27,.39),black)
for y in [.48,.53,.58,.63]:box('Cooling fin',(0,y,-.10),(.34,.018,.30),chrome,.005)
authored('CourierFuelTank.fbx','Original fuel tank')
authored('Seat.fbx','Original seat',(0,.99,-.32),(.36,.15,.74),black)
authored('Fender.fbx','Original front fender',(0,.66,.76),(.19,.17,.55),orange)
authored('Fender.fbx','Original rear fender',(0,.67,-.67),(.22,.19,.58),orange)
sphere('Round headlamp bezel',(0,1.08,.69),(.31,.31,.16),chrome);sphere('Headlamp lens',(0,1.08,.78),(.245,.245,.04),light)
box('Delivery box',(0,1.16,-.85),(.56,.48,.50),green,.06);box('Delivery lid',(0,1.42,-.85),(.59,.045,.53),black,.015)
box('Delivery stripe',(0,1.18,-1.105),(.43,.07,.012),cream,.005)
box('Plate',(0,.75,-.99),(.30,.13,.02),cream,.008)
# Courier pose follows CockroachBuilder.BuildCharacter's seated pivots.
sphere('Pelvis',(0,1.02,-.30),(.36,.24,.32),brown);sphere('Shorts',(0,1.04,-.30),(.39,.20,.34),navy)
authored('CourierCoat.obj','Original courier coat',(0,1.255,-.135),(.43,.48,.33),orange)
head=(0,1.52,.105)
authored('CourierHeadShell.fbx','Original courier head',head)
sphere('Face',(0,1.538,.22),(.218,.177,.15),brown)
for s in (-1,1):
 sphere('Eye white',(s*.075,1.62,.255),(.105,.12,.08),white)
 sphere('Iris',(s*.075,1.615,.288),(.055,.06,.03),dark)
 sphere('Pupil',(s*.075,1.615,.300),(.03,.033,.012),eye)
 sphere('Eye highlight',(s*.075+.008,1.626,.307),(.016,.016,.008),white)
 rod('Brow',(s*.075-.04,1.694,.285),(s*.075+.04,1.682,.285),.009,dark)
 sphere('Wing',(s*.10,1.22,-.34),(.22,.57,.12),brown)
 shoulder=(s*.21,1.37,.015);elbow=(s*.36,1.18,.21);grip=(s*.33,1.24,.55)
 rod('Upper arm',shoulder,elbow,.047,brown);rod('Forearm',elbow,grip,.042,brown);sphere('Elbow',elbow,(.10,.10,.10),dark);sphere('Hand',grip,(.10,.075,.115),dark)
 hip=(s*.13,.98,-.28);knee=(s*.235,.84,.08);foot=(s*.23,.45,-.02)
 rod('Thigh',hip,knee,.065,navy);rod('Shin',knee,foot,.05,brown)
 authored('Boot.fbx','Original boot',(s*.23,.40,.04),(.12,.10,.25),cream)
 points=[(s*.05,1.72,.225),(s*.12,1.86,.24),(s*.22,1.96,.23),(s*.32,2.01,.17),(s*.41,1.99,.09)]
 for i in range(len(points)-1):rod('Antenna',points[i],points[i+1],.009-i*.0014,dark)
 sphere('Mandible',(s*.055,1.49,.237),(.025,.04,.025),dark)
sphere('Mouth',(0,1.477,.263),(.10,.035,.04),dark)
# No source assets are changed. Web export only.
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models/hba-courier.glb'),export_format='GLB',use_selection=True,export_apply=True,export_animations=False,export_yup=True)
triangles=sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH')
manifest={'source':'HBA project owned authored mesh parts and seated pose dimensions from CockroachBuilder/BikeVisual','adaptation':'Web showroom assembly, not a full untouched Unity prefab export','assets':['CourierHeadShell.fbx','CourierFuelTank.fbx','CourierCoat.obj','RetroTire.fbx','Fender.fbx','Seat.fbx','Boot.fbx'],'polygons':triangles,'bytes':(ROOT/'public/models/hba-courier.glb').stat().st_size}
(ROOT/'public/models/manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf8')
print(json.dumps(manifest))
