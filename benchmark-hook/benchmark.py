import bpy,os,time,json,struct,_cycles
from pathlib import Path
s=bpy.context.scene
r=s.render
c=s.cycles
r.engine='CYCLES'
c.device='CPU'
r.resolution_x=1440
r.resolution_y=2560
r.resolution_percentage=100
r.fps=30
r.fps_base=1.0
c.samples=12
c.use_adaptive_sampling=True
c.adaptive_min_samples=4
c.adaptive_threshold=.11
c.max_bounces=5
c.diffuse_bounces=2
c.glossy_bounces=3
c.transparent_max_bounces=16
c.use_denoising=bool(_cycles.with_openimagedenoise)
if c.use_denoising:
    c.denoiser='OPENIMAGEDENOISE'
    c.denoising_input_passes='RGB_ALBEDO_NORMAL'
    c.denoising_prefilter='ACCURATE'
r.use_persistent_data=True
r.image_settings.file_format='PNG'
r.image_settings.color_mode='RGB'
r.image_settings.color_depth='8'
r.image_settings.compression=12
frame=int(os.environ['FRAME'])
s.frame_set(frame)
r.filepath=str(Path.cwd()/'frame.png')
start=time.monotonic()
bpy.ops.render.render(write_still=True)
secs=time.monotonic()-start
width,height=struct.unpack('>II',Path('frame.png').read_bytes()[16:24])
assert (width,height)==(1440,2560)
result={'frame':frame,'resolution':[width,height],'seconds':secs,'device':'CPU','denoise':c.use_denoising,'samples':c.samples}
Path('timing.json').write_text(json.dumps(result))
print('NATIVE 2K BENCHMARK',json.dumps(result),flush=True)
