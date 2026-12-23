import bpy, sys, math
from mathutils import Vector
args = sys.argv[sys.argv.index('--')+1:]; OUT=args[0]; WHAT=args[1].split(','); RES=int(args[2]); SPP=int(args[3])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def mat(name,rgb,rough=.5,metal=0,sss=0,sheen=0,bump=0,coat=0,scale=60):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.12,.06,.03)
    if sheen: b.inputs['Sheen Weight'].default_value=sheen
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08
    if bump:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=6
        u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.03
        m.node_tree.links.new(t.outputs[0],u.inputs['Height']); m.node_tree.links.new(u.outputs[0],b.inputs['Normal'])
    return m
def lin(h): 
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in v)
FUR=mat('fur',lin('#c98f56'),.62,sss=.12,sheen=.35,bump=.22); PALE=mat('pale',lin('#f3dfc0'),.62,sss=.12,sheen=.35,bump=.18)
DARK=mat('dark',lin('#4a2f22'),.6,sss=.05,sheen=.2,bump=.15); NOSE=mat('nose',lin('#17110f'),.18,coat=.6); EYE=mat('eye',lin('#0c0807'),.05,coat=1)
RED=mat('red',lin('#e10020'),.42,sss=.03,coat=.15); REDC=mat('redcloth',lin('#e10020'),.75,sheen=.3,bump=.25,scale=90); WHITE=mat('white',lin('#ffffff'),.4,sss=.05)
GOLD=mat('gold',lin('#f2b632'),.22,metal=1); GOLD2=mat('gold2',lin('#d98e12'),.3,metal=1); BLACK=mat('black',lin('#1b1b1d'),.35,coat=.4); GREY=mat('grey',lin('#c9c9cf'),.5); STEEL=mat('steel',lin('#8d9097'),.25,metal=.9); CRUST=mat('crust',lin('#b9702c'),.6,sss=.05,bump=.25); WORS=mat('wors',lin('#7c3a24'),.35,coat=.4,bump=.2); STRAW=mat('straw',lin('#e2bd72'),.8,bump=.4,scale=120); KHAKI=mat('khaki',lin('#a98b5b'),.8,bump=.2,scale=90)
ORANGE=mat('orange',lin('#ef7d1a'),.5,sss=.08,bump=.12); FISH=mat('fish',lin('#8fa3b5'),.22,metal=.5,coat=.5); NAVY=mat('navy',lin('#26262b'),.75,sheen=.3,bump=.2,scale=90); PINK=mat('pink',lin('#ff9aa6'),.4,sss=.1,coat=.3); GREEN=mat('green',lin('#3f9b46'),.5,sss=.1)
def fin(o,m,bev=0,sub=0):
    o.data.materials.append(m)
    if bev: x=o.modifiers.new('b','BEVEL'); x.width=bev; x.segments=5; x.limit_method='ANGLE'
    if sub: x=o.modifiers.new('s','SUBSURF'); x.levels=x.render_levels=sub
    if hasattr(o.data,'polygons'):
        for p in o.data.polygons: p.use_smooth=True
    return o
def ball(c,r,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=40,location=c,rotation=rot); o=bpy.context.object; o.scale=r if isinstance(r,tuple) else (r,)*3; return fin(o,m)
def box(c,s,m,bev=.05,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=rot); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return fin(o,m,bev)
def cyl(c,r,d,m,rot=(0,0,0),bev=.03,r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=d,location=c,rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=96,radius1=r,radius2=r2,depth=d,location=c,rotation=rot)
    return fin(bpy.context.object,m,bev)
def tor(c,R,r,m,rot=(0,0,0),sc_=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_segments=96,minor_segments=32,major_radius=R,minor_radius=r,location=c,rotation=rot); o=bpy.context.object; o.scale=sc_; return fin(o,m)
def tube(pts,r,m,taper=None):
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=10; cu.use_fill_caps=True; cu.resolution_u=24
    s=cu.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for i,p in enumerate(pts):
        b=s.bezier_points[i]; b.co=p; b.handle_left_type=b.handle_right_type='AUTO'; b.radius=taper[i] if taper else 1
    o=bpy.data.objects.new('t',cu); sc.collection.objects.link(o); cu.materials.append(m); return o
def star(c,R,m,d=.12,rot=(math.pi/2,0,0),k=.5):
    v=[];n=5
    for i in range(n*2):
        a=math.pi/2+i*math.pi/n; q=R if i%2==0 else R*k; v.append((q*math.cos(a),q*math.sin(a),0))
    me=bpy.data.meshes.new('st'); me.from_pydata(v,[],[list(range(n*2))]); o=bpy.data.objects.new('st',me); sc.collection.objects.link(o); o.location=c; o.rotation_euler=rot
    x=o.modifiers.new('sol','SOLIDIFY'); x.thickness=d; x.offset=0; fin(o,m); y=o.modifiers.new('b','BEVEL'); y.width=.03; y.segments=4; return o

# What Suri wears at each level. One new thing each time, and each outfit is a whole look.
WEAR={1:'',2:'wave scarf',3:'wave scarf bag',4:'wave scarf bag cap',5:'wave scarf bag cap medal',
 6:'wave scarf bag cap shades',7:'wave scarf toque loaf',8:'wave apron tongs',9:'wave scarf straw carrots',10:'wave scarf safari glasses',
 11:'wave scarf bucket fish',12:'wave band shirt ball',13:'wave scarf phones shades',14:'wave scarf cap medal cup',15:'wave cap pack flag',
 16:'wave cape chest',17:'wave captain jacket',18:'wave cape goldshades wand',19:'wave robe staff',20:'wave robe staff medal crown coinpile'}
def meerkat(lv):
    W=WEAR[lv].split(); has=lambda *k: any(x in W for x in k); holds=has('bag','loaf','carrots','fish','ball','cup')
    # body
    ball((0,.05,.98),(.60,.50,.98),FUR); ball((0,-.13,.92),(.44,.42,.80),PALE)
    for s in(-1,1):
        ball((s*.32,-.28,.13),(.24,.36,.15),FUR); ball((s*.34,.0,.42),(.32,.36,.40),FUR)
    tube([(.2,.45,.25),(.75,.7,.25),(1.15,.55,.6),(1.2,.45,1.05)],.13,FUR,[1.1,1,.85,.7]); ball((1.2,.45,1.1),(.1,.1,.17),DARK)
    # head
    ball((0,0,2.35),(.76,.66,.65),FUR); ball((0,-.18,2.16),(.62,.52,.44),PALE)
    ball((0,-.52,2.14),(.33,.40,.245),PALE); ball((0,-.36,2.36),(.20,.42,.20),FUR)
    ball((0,-.90,2.215),(.115,.08,.08),NOSE)
    for s in(-1,1):
        ball((s*.30,-.50,2.42),(.215,.145,.235),DARK,(0,s*.35,s*.35)); ball((s*.295,-.60,2.43),(.125,.085,.14),EYE,(0,0,s*.3))
        ball((s*.255,-.685,2.485),.034,WHITE); ball((s*.325,-.668,2.385),.016,WHITE)
        ball((s*.70,.06,2.46),(.17,.11,.21),DARK,(0,s*.35,0)); ball((s*.72,-.01,2.46),(.10,.07,.13),FUR,(0,s*.35,0))
    tube([(-.19,-.80,2.10),(-.10,-.875,2.035),(0,-.895,2.02),(.10,-.875,2.035),(.19,-.80,2.10)],.015,NOSE)
    # arms: left holds, right waves
    if holds: tube([(-.48,-.05,1.55),(-.74,-.28,1.25),(-.72,-.5,.98)],.135,FUR,[1.1,1,.9]); ball((-.72,-.52,.95),.145,FUR)
    else: tube([(-.48,-.05,1.55),(-.58,-.36,1.2),(-.24,-.52,1.08)],.135,FUR,[1.1,1,.9]); ball((-.22,-.53,1.08),.14,FUR)
    if has('wave'): tube([(.48,-.05,1.52),(.90,-.18,1.55),(1.05,-.3,1.95)],.135,FUR,[1.1,1,.9]); ball((1.06,-.31,2.0),(.15,.12,.17),FUR)
    else: tube([(.48,-.05,1.55),(.58,-.36,1.2),(.24,-.52,1.08)],.135,FUR,[1.1,1,.9]); ball((.22,-.53,1.08),.14,FUR)
    if has('scarf'):
        tor((0,-.02,1.74),.47,.145,REDC,(-.12,0,0),(1.05,.95,1)); box((.24,-.55,1.42),(.23,.09,.55),REDC,.04,(-.22,-.12,0)); ball((.2,-.52,1.70),(.15,.11,.13),REDC)
    if has('bag'):
        box((-.80,-.60,.42),(.62,.36,.66),RED,.03,(0,0,.18)); 
        for y in(-.08,.08): tube([(-.95,-.62+y,.74),(-.90,-.60+y,1.0),(-.70,-.58+y,1.0),(-.64,-.57+y,.74)],.022,WHITE)
        for i,(w) in enumerate((.05,.025,.05,.02,.035,.05,.02)): box((-.965+.055*i,-.80+.010*i,.44),(w*.6,.012,.24),WHITE,.002,(0,0,.18))
        ball((-.92,-.55,.82),(.15,.13,.13),GREEN); tube([(-.62,-.5,.7),(-.58,-.5,.98),(-.52,-.5,1.12)],.05,PALE)
    if has('cap'):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=40,location=(0,.03,2.70)); o=bpy.context.object; o.scale=(.70,.63,.42)
        import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<-.02],context='VERTS'); bm.to_mesh(o.data); bm.free(); fin(o,REDC); x=o.modifiers.new('so','SOLIDIFY'); x.thickness=.05
        ball((0,-.62,2.74),(.50,.42,.05),REDC,(.18,0,0)); ball((0,.03,3.13),.05,REDC); cyl((0,-.56,2.93),.15,.03,WHITE,(1.05,0,0),.01); star((0,-.585,2.945),.10,RED,.03,(1.05,0,0))
    if has('medal'):
        tube([(-.36,-.42,1.62),(-.2,-.62,1.35),(0,-.68,1.16),(.2,-.62,1.35),(.36,-.42,1.62)],.035,WHITE); cyl((0,-.72,1.02),.21,.06,GOLD,(1.45,0,0),.02); star((0,-.765,1.02),.12,GOLD2,.04,(1.45,0,0))
    if has('crown'):
        cyl((0,.02,3.0),.40,.16,GOLD,bev=.03); 
        for i in range(8):
            a=i*math.pi/4; p=(.36*math.cos(a),.02+.36*math.sin(a)); cyl((p[0],p[1],3.2),.13,.32,GOLD,bev=.01,r2=.012); ball((p[0],p[1],3.38),.05,RED)
        ball((0,.05,2.98),(.36,.36,.25),REDC)
    R=(1.06,-.31,2.0); L=(-.72,-.52,.95)  # raised hand, holding hand
    if has('shades','goldshades'):
        g=GOLD if has('goldshades') else BLACK
        for s in(-1,1): ball((s*.30,-.66,2.43),(.255,.07,.20),g,(0,0,s*.28)); tube([(s*.50,-.58,2.47),(s*.68,-.25,2.50),(s*.74,.02,2.50)],.028,g)
        tube([(-.10,-.72,2.47),(0,-.76,2.49),(.10,-.72,2.47)],.03,g)
        for s in(-1,1): ball((s*.30-.09,-.725,2.50),(.05,.012,.035),WHITE,(0,.5,0))
    if has('toque'):
        cyl((0,.02,2.93),.46,.30,WHITE,bev=.04)
        for i in range(7): a=i*math.tau/7; ball((.30*math.cos(a),.02+.28*math.sin(a),3.18),(.27,.27,.25),WHITE)
        ball((0,.02,3.24),(.36,.34,.24),WHITE); tor((0,.02,2.84),.465,.035,RED)
    if has('loaf'):
        ball((-.86,-.68,1.02),(.40,.23,.23),CRUST,(0,.15,.2))
        for k in(-.18,0,.18): tube([(-.86+k-.06,-.86,1.05-k*.12),(-.86+k,-.83,1.20-k*.12),(-.86+k+.06,-.70,1.25-k*.12)],.025,PALE)
    if has('apron'):
        ball((0,-.19,.88),(.47,.42,.74),REDC); box((0,-.62,.72),(.42,.05,.22),RED,.02,(.05,0,0)); star((0,-.625,1.14),.15,WHITE,.05,(1.42,0,0))
        for s in(-1,1): tube([(s*.24,-.44,1.45),(s*.36,-.28,1.68),(s*.30,.1,1.80)],.035,WHITE)
        tor((0,.02,.98),.56,.03,WHITE,(0,0,0),(1.04,.95,1))
    if has('tongs'):
        for s in(-1,1): tube([(R[0]+s*.03,R[1]-.12,R[2]-.12),(R[0]+s*.12,R[1]-.12,R[2]+.35),(R[0]+s*.05,R[1]-.12,R[2]+.74)],.035,STEEL)
        tube([(R[0]-.20,R[1]-.14,R[2]+.72),(R[0],R[1]-.16,R[2]+.80),(R[0]+.20,R[1]-.14,R[2]+.72)],.085,WORS)
    if has('straw','safari','bucket'):
        m=STRAW if has('straw') else KHAKI if has('safari') else REDC
        if has('bucket'): cyl((0,.0,2.80),.80,.22,m,(.08,0,0),.03,r2=.56); cyl((0,.02,3.0),.56,.30,m,(.08,0,0),.07,r2=.46)
        else: cyl((0,-.02,2.80),1.02,.05,m,(.10,0,0),.02); ball((0,.02,2.84),(.56,.54,.42),m); tor((0,.0,2.87),.55,.05,RED if has('straw') else DARK,(.10,0,0),(1,.96,1))
    if has('carrots'):
        for i,(dx,ro) in enumerate(((-.20,.25),(0,0),(.20,-.25))):
            cyl((-.80+dx,-.70,.70),.02,.62,ORANGE,(0,ro,0),.01,r2=.115); 
            for k in(-.08,0,.08): tube([(-.80+dx*.6,-.70,1.0),(-.80+dx*.5+k,-.70,1.22),(-.80+dx*.4+k*2.2,-.72,1.40)],.03,GREEN)
    if has('glasses'):
        for s in(-1,1): cyl((s*.17,-.66,1.22),.15,.30,BLACK,(1.45,0,0),.03,r2=.12); cyl((s*.17,-.815,1.24),.115,.02,GREY,(1.45,0,0),.005)
        box((0,-.62,1.24),(.16,.12,.10),BLACK,.02); tube([(-.30,-.40,1.62),(-.26,-.58,1.42),(-.17,-.62,1.32)],.025,DARK); tube([(.30,-.40,1.62),(.26,-.58,1.42),(.17,-.62,1.32)],.025,DARK)
    if has('fish'):
        ball((-.84,-.70,.74),(.17,.12,.36),FISH,(0,.15,0)); ball((-.80,-.80,.52),.035,EYE); cyl((-.90,-.70,1.16),.20,.24,FISH,(0,.15,0),.02,r2=.03); ball((-.72,-.70,.76),(.10,.03,.09),RED)
    if has('band'): tor((0,.0,2.72),.655,.075,RED,(.08,0,0),(1,.90,1)); star((0,-.655,2.72),.10,WHITE,.04,(1.45,0,0))
    if has('shirt'):
        ball((0,-.02,1.05),(.64,.56,.72),RED); tor((0,-.02,1.72),.36,.06,WHITE,(-.1,0,0)); box((-.10,-.585,1.18),(.07,.05,.34),WHITE,.01,(.05,0,0)); box((.12,-.585,1.31),(.22,.05,.07),WHITE,.01,(.05,0,0)); box((.12,-.595,1.18),(.22,.05,.07),WHITE,.01,(.05,0,0)); box((.12,-.595,1.045),(.22,.05,.07),WHITE,.01); box((.205,-.59,1.245),(.06,.05,.15),WHITE,.01); box((.035,-.59,1.11),(.06,.05,.15),WHITE,.01)
    if has('ball'):
        b=(-.88,-.62,.42); ball(b,.40,WHITE)
        for d in((0,-1,.1),(.75,-.6,.35),(-.72,-.6,.35),(.45,-.65,-.7),(-.45,-.65,-.7),(0,-.45,.95)):
            v=Vector(d).normalized(); ball(tuple(Vector(b)+v*.355),(.125,.125,.052),BLACK,tuple(v.to_track_quat('Z','Y').to_euler()))
    if has('phones'):
        tube([(-.80,.05,2.50),(-.62,.05,2.96),(0,.05,3.14),(.62,.05,2.96),(.80,.05,2.50)],.065,BLACK)
        for s in(-1,1): cyl((s*.82,.0,2.42),.26,.18,RED,(0,math.pi/2,0),.05); cyl((s*.93,.0,2.42),.17,.05,WHITE,(0,math.pi/2,0),.02)
    if has('cup'):
        c=(-.88,-.66,.55); cyl((c[0],c[1],c[2]-.38),.25,.16,BLACK,bev=.03); cyl((c[0],c[1],c[2]-.18),.06,.30,GOLD); cyl((c[0],c[1],c[2]+.22),.15,.56,GOLD,bev=.04,r2=.33); tor((c[0],c[1],c[2]+.50),.32,.03,GOLD)
        for s in(-1,1): tube([(c[0]+s*.29,c[1],c[2]+.42),(c[0]+s*.48,c[1],c[2]+.38),(c[0]+s*.42,c[1],c[2]+.14),(c[0]+s*.20,c[1],c[2]+.08)],.035,GOLD)
        star((c[0],c[1]-.29,c[2]+.27),.13,RED,.05,(1.36,0,0))
    if has('pack'):
        ball((0,.50,1.25),(.66,.34,.66),RED); ball((0,.50,1.95),(.70,.16,.16),KHAKI)
        for s in(-1,1): tube([(s*.38,.2,1.78),(s*.40,-.36,1.58),(s*.42,-.50,1.15),(s*.52,-.25,.78)],.06,BLACK)
    if has('flag'):
        tube([(R[0]+.02,R[1]-.12,R[2]-.55),(R[0]+.02,R[1]-.12,R[2]+.95)],.03,WHITE); box((R[0]-.28,R[1]-.12,R[2]+.72),(.58,.035,.38),RED,.01); star((R[0]-.28,R[1]-.145,R[2]+.72),.12,WHITE,.03); ball((R[0]+.02,R[1]-.12,R[2]+.98),.055,GOLD)
    if has('cape','robe'):
        import bmesh
        me=bpy.data.meshes.new('cape'); vs=[]; fs=[]; nu,nv=40,14
        for a in range(nv+1):
            k=a/nv; z=1.80-1.70*k; w=.50+.62*k**.8
            for u in range(nu+1): q=(u/nu-.5)*math.pi*1.06; f=1+.05*k*math.cos(u*1.35); vs.append((w*f*math.sin(q),.10+.62*w*f*math.cos(q)+.12*k,z))
        for a in range(nv):
            for u in range(nu): n=a*(nu+1)+u; fs.append((n,n+1,n+nu+2,n+nu+1))
        me.from_pydata(vs,[],fs); o=bpy.data.objects.new('cape',me); sc.collection.objects.link(o); x=o.modifiers.new('so','SOLIDIFY'); x.thickness=.05; fin(o,REDC,0,1)
        if has('robe'):
            for i in range(22): a=i*math.tau/22; ball((.50*math.cos(a),-.02+.46*math.sin(a),1.72-.10*math.sin(-a)),(.135,.135,.125),WHITE)
            for i in range(0,22,3): a=i*math.tau/22+.1; ball((.60*math.cos(a),-.02+.565*math.sin(a),1.72-.10*math.sin(-a)),(.03,.03,.05),BLACK)
            cyl((0,-.58,1.60),.13,.06,GOLD,(1.35,0,0),.02); star((0,-.615,1.61),.075,RED,.03,(1.35,0,0))
        else: tor((0,-.02,1.74),.45,.085,REDC,(-.12,0,0),(1.05,.95,1)); cyl((0,-.50,1.66),.12,.06,GOLD,(1.3,0,0),.02)
    if has('chest'): star((0,-.585,1.12),.30,RED,.07,(1.50,0,0)); star((0,-.625,1.12),.18,GOLD,.05,(1.50,0,0))
    if has('jacket'):
        ball((0,-.01,1.02),(.645,.565,.74),NAVY); ball((0,-.36,1.42),(.20,.20,.30),WHITE); cyl((0,-.565,1.34),.03,.36,RED,(.10,0,0),.01,r2=.07)
        for s in(-1,1):
            for z in(.72,.96): ball((s*.17,-.56,z),.048,GOLD)
            ball((s*.50,-.06,1.62),(.20,.20,.07),GOLD,(0,s*.5,0))
    if has('captain'):
        cyl((0,.02,2.86),.60,.18,BLACK,(.06,0,0),.02); cyl((0,.02,3.05),.60,.24,WHITE,(.06,0,0),.06,r2=.76); ball((0,-.56,2.78),(.44,.30,.045),BLACK,(.28,0,0)); tor((0,.02,2.92),.605,.025,GOLD,(.06,0,0)); star((0,-.66,3.03),.13,GOLD,.05,(1.75,0,0))
    if has('wand'): tube([(R[0],R[1]-.12,R[2]-.35),(R[0]+.04,R[1]-.12,R[2]+.45)],.032,WHITE); star((R[0]+.05,R[1]-.13,R[2]+.66),.32,GOLD,.12)
    if has('staff'): tube([(R[0]+.02,R[1]-.13,.06),(R[0]+.02,R[1]-.13,R[2]+.45)],.045,GOLD); ball((R[0]+.02,R[1]-.13,R[2]+.52),.13,RED); star((R[0]+.02,R[1]-.14,R[2]+.82),.22,GOLD,.10)
    if has('coinpile'):
        for x,y,n in((-.92,.10,4),(-.66,-.20,2),(-1.16,-.18,2)):
            for i in range(n): cyl((x+.02*(i%2),y,.06+i*.115),.24,.10,GOLD if i%2 else GOLD2,bev=.02)

def coin(c,r=.62,rot=(math.pi/2,0,0)):
    cyl(c,r,.16,GOLD,rot,.035)
def slip(c=(0,0,0),rot=(0,0,0),k=1):
    o=box(c,(1.15*k,.05,1.7*k),WHITE,.01,rot)
def thing(n):
    if n=='coins':
        for i in range(5): cyl((.55,.1,.09+i*.17),.52,.15,GOLD if i%2 else GOLD2,bev=.03)
        for i in range(3): cyl((-.45,.25,.09+i*.17),.52,.15,GOLD if i%2 else GOLD2,bev=.03)
        cyl((-.32,-.45,.60),.60,.15,GOLD,(1.35,0,.25),.03); star((-.30,-.54,.62),.33,RED,.06,(1.35,0,.25))
    if n=='slip':
        import bmesh
        w,h=.62,1.0; pts=[(-w,h)]; k=9
        pts=[(-w+2*w*i/(2*k),h+(.07 if i%2 else 0)) for i in range(2*k+1)]+[(w-2*w*i/(2*k),-h-(.07 if i%2 else 0)) for i in range(2*k+1)]
        me=bpy.data.meshes.new('s'); me.from_pydata([(a,0,b+1.1) for a,b in pts],[],[list(range(len(pts)))]); o=bpy.data.objects.new('s',me); sc.collection.objects.link(o); x=o.modifiers.new('so','SOLIDIFY'); x.thickness=.07; fin(o,WHITE)
        for p in me.polygons: p.use_smooth=False
        box((0,-.06,1.78),(.62,.04,.12),RED,.02)
        for i,z in enumerate((1.5,1.32,1.14)): box((-.18,-.06,z),(.62-(i%2)*.14,.04,.055),GREY,.01); box((.40,-.06,z),(.16,.04,.055),GREY,.01)
        for i,wd in enumerate((.05,.02,.05,.03,.02,.06,.02,.04,.02,.05,.03)): box((-.42+i*.084,-.06,.62),(wd,.04,.46),BLACK,.004)
        cyl((.62,-.32,.42),.36,.12,GOLD,(1.45,0,-.3),.03); star((.61,-.40,.43),.20,RED,.05,(1.45,0,-.3))
    if n=='trophy':
        cyl((0,0,.14),.52,.28,BLACK,bev=.05); cyl((0,0,.36),.30,.18,GOLD2,bev=.03); cyl((0,0,.62),.11,.45,GOLD)
        o=cyl((0,0,1.28),.30,.95,GOLD,bev=.06,r2=.66); tor((0,0,1.75),.64,.05,GOLD)
        for s in(-1,1): tube([(s*.58,0,1.62),(s*.98,0,1.60),(s*.90,0,1.15),(s*.42,0,1.02)],.065,GOLD)
        star((0,-.56,1.36),.27,RED,.08,(1.32,0,0))
    if n=='gift':
        box((0,0,.55),(1.35,1.35,1.05),RED,.05); box((0,0,1.15),(1.5,1.5,.28),RED,.05); box((0,0,.62),(.26,1.40,1.22),WHITE,.02); box((0,0,.62),(1.40,.26,1.22),WHITE,.02); box((0,0,1.16),(.27,1.53,.31),WHITE,.02); box((0,0,1.16),(1.53,.27,.31),WHITE,.02)
        for s in(-1,1): tor((s*.32,0,1.55),.25,.075,WHITE,(math.pi/2,s*.5,0),(1.15,.8,1))
        ball((0,0,1.42),.13,WHITE)
    if n=='basket':
        cyl((0,0,.5),.62,.85,RED,bev=.05,r2=.85); 
        for z in(.3,.5,.7): tor((0,0,z),.655+.27*(z-.08)/.85*.9,.025,WHITE)
        tor((0,0,.94),.85,.06,RED); tube([(-.82,0,.95),(-.6,0,1.75),(0,0,2.0),(.6,0,1.75),(.82,0,.95)],.055,BLACK)
        ball((-.35,-.2,1.05),.32,mat('ap',lin('#d5202c'),.3,sss=.1,coat=.5)); ball((.25,-.25,1.02),.30,mat('or',lin('#f29a2e'),.45,sss=.1,bump=.2,scale=30)); tube([(.35,.2,.9),(.5,.25,1.4),(.6,.2,1.8)],.12,PALE); ball((-.1,.35,1.15),.36,GREEN)
    if n=='tag':
        o=box((0,0,1),(1.5,.16,1.0),RED,.12,(0,-.5,0)); cyl((-.45,-.02,1.25),.11,.3,WHITE,(math.pi/2,0,0),.01); star((.18,-.12,.92),.30,WHITE,.05,(math.pi/2,0,.0))
        tube([(-.45,-.1,1.25),(-.75,-.1,1.6),(-.55,.1,1.95),(-.3,.1,1.75)],.03,BLACK)
    if n=='loaf':
        ball((0,0,.72),(1.0,.62,.60),CRUST,(0,0,.25))
        for k in(-.45,0,.45): tube([(k-.12,-.50+.06*k,.92),(k,-.28,1.26),(k+.16,.10,1.33)],.055,PALE)
    if n=='mug':
        cyl((0,0,.72),.56,1.15,RED,bev=.08,r2=.62); cyl((0,0,1.27),.54,.06,DARK,bev=.01); tor((0,0,1.29),.58,.05,RED); tor((.70,0,.75),.30,.085,RED,(math.pi/2,0,0),(1,1.15,1)); star((-.12,-.60,.74),.24,WHITE,.05,(1.52,0,-.12))
        for x in(-.2,.15): tube([(x,0,1.45),(x+.10,0,1.65),(x-.05,0,1.82),(x+.08,0,2.02)],.05,WHITE,[1,.9,.7,.3])
    if n=='piggy':
        ball((0,.05,.88),(.86,.66,.66),PINK); cyl((-.78,-.28,.86),.24,.24,PINK,(0,math.pi/2,.34),.06)
        for s in(-.10,.10): ball((-.895-s*.05,-.32+s,.88),(.03,.045,.07),RED)
        ball((-.52,-.49,1.10),.065,EYE); ball((-.50,.38,1.42),(.10,.16,.20),PINK,(.3,-.3,0)); ball((-.42,-.32,1.46),(.10,.16,.20),PINK,(-.3,-.3,0))
        for x in(-.42,.42):
            for y in(-.30,.36): cyl((x,y,.20),.15,.36,PINK,bev=.05)
        cyl((.05,-.02,1.78),.36,.09,GOLD,(1.45,0,.25),.02); box((.05,.03,1.53),(.55,.09,.05),DARK,.01,(0,0,.25))
    if n=='pin':
        ball((0,0,1.42),.62,RED); cyl((0,0,.72),.02,1.05,RED,bev=.005,r2=.53); ball((-.10,-.42,1.48),(.27,.25,.27),WHITE); cyl((0,0,.06),.55,.07,GREY,bev=.03)
    if n=='heart':
        import bmesh
        ps=[(16*math.sin(a)**3,13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a)) for a in (i*math.tau/72 for i in range(72))]
        me=bpy.data.meshes.new('h'); me.from_pydata([(x*.053,0,y*.053+1.0) for x,y in ps],[],[list(range(72))]); o=bpy.data.objects.new('h',me); sc.collection.objects.link(o); x=o.modifiers.new('so','SOLIDIFY'); x.thickness=.42; x.offset=0; fin(o,RED); b=o.modifiers.new('b','BEVEL'); b.width=.17; b.segments=8; b.limit_method='ANGLE'
    if n=='apple':
        ap=mat('ap2',lin('#d5202c'),.25,sss=.1,coat=.6); ball((-.30,-.1,.62),(.62,.60,.58),ap); tube([(-.30,-.1,1.1),(-.26,-.1,1.28),(-.16,-.1,1.42)],.04,DARK); ball((-.02,-.12,1.34),(.20,.05,.10),GREEN,(0,-.4,0))
        tube([(.15,-.25,.18),(.72,-.35,.24),(1.05,-.2,.68),(1.02,-.05,1.15)],.17,mat('ban',lin('#f6cf3b'),.45,sss=.1),[.45,1.1,1.1,.35])
    if n=='grill':
        ball((0,0,.98),(.78,.70,.40),BLACK); cyl((0,0,1.10),.80,.08,BLACK,bev=.02)
        for a in(0.4,2.5,4.6): tube([(.45*math.cos(a),.45*math.sin(a),.80),(.70*math.cos(a),.70*math.sin(a),.02)],.045,GREY)
        for y in range(-3,4): w=math.sqrt(max(.01,.70**2-(y*.19)**2)); tube([(-w,y*.19,1.17),(w,y*.19,1.17)],.02,GREY)
        tube([(-.45,-.15,1.27),(-.10,-.40,1.27),(.40,-.25,1.27),(.38,.18,1.27),(-.05,.25,1.27),(-.12,-.05,1.27)],.105,WORS)
    if n=='star':
        star((0,0,1.0),1.0,GOLD,.34,(math.pi/2,0,0),.52)
    if n=='calendar':
        box((0,0,.95),(1.6,.35,1.5),WHITE,.10); box((0,-.01,1.52),(1.62,.37,.42),RED,.08)
        for s in(-.42,.42): cyl((s,-.1,1.75),.07,.34,BLACK,bev=.02)
        for i in range(4):
            for j in range(3): box((-.51+.34*i,-.19,1.12-.29*j),(.2,.04,.17),RED if (i,j)==(2,1) else GREY,.02)
def light(c,e,s,col=(1,1,1)):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=col; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=c; o.rotation_euler=(Vector((0,0,1.4))-Vector(c)).to_track_quat('-Z','Y').to_euler()
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o,do_unlink=True)
sc.render.engine='CYCLES'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.render.film_transparent=True
try:
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
    for d in p.devices: d.use=True
    sc.cycles.device='GPU'
except Exception as e: print('cpu',e)
sc.render.resolution_x=sc.render.resolution_y=RES; sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.97,.95,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
for n in WHAT:
    clear()
    m=n[0]=='m' and n[1:].isdigit()
    if m: meerkat(int(n[1:]))
    else: thing(n)
    light((-3.5,-4,5.5),330,3); light((4,-3,2.5),110,3,(1,.93,.88)); light((1.5,4,4.5),260,2)
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.lens=70
    lv=int(n[1:]) if m else 0
    if m: tgt=Vector((.08,0,1.72)); co.location=(-.9 if False else -.55,-9.0,2.35)
    else: tgt=Vector((0,0,.95)); co.location=(-1.6,-6.4,2.9)
    if not m and n in('slip','calendar','tag','trophy','pin','heart','star','flame'): co.location=(-1.5,-6.6,1.9)
    co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=f'{OUT}/{n}.png'; bpy.ops.render.render(write_still=True)
