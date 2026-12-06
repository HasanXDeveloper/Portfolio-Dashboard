// Uniform mapping adapted from Paper Shaders' official React adapters (Apache-2.0).
// Use the vanilla runtime so no second React animation/rendering framework is installed.
import {ShaderMount,meshGradientFragmentShader,godRaysFragmentShader,getShaderColorFromString,getShaderNoiseTexture,type ShaderMountUniforms} from '@paper-design/shaders';
import type {Content} from '@/lib/shared/schema';
export async function createScene(element:HTMLElement,settings:Content['settings']['background'],accent:Content['settings']['accent'],signal:AbortSignal){
 const colors={mint:['#000000','#000000','#010707','#366259','#071717','#000000'],blue:['#000000','#000000','#02060b','#3e526e','#09131f','#000000'],violet:['#000000','#000000','#07050c','#5b496d','#15101d','#000000'],amber:['#000000','#000000','#090702','#6b5b40','#1a150c','#000000']}[accent];
 const sizing={u_fit:2,u_scale:1.15,u_rotation:35,u_originX:.5,u_originY:.5,u_offsetX:0,u_offsetY:0,u_worldWidth:0,u_worldHeight:0};
 const rays=settings.style==='rays';
 const noise=rays?getShaderNoiseTexture():undefined;
 if(noise)await noise.decode();
 if(signal.aborted||!element.isConnected)return null;
 const uniforms:ShaderMountUniforms=rays?{...sizing,u_rotation:-25,u_offsetY:-.55,u_colorBack:getShaderColorFromString('#000000'),u_colorBloom:getShaderColorFromString(colors[3]),u_colors:[colors[3],'#bdcbc7',colors[4]].map(getShaderColorFromString),u_colorsCount:3,u_density:.3,u_spotty:.28,u_midIntensity:0,u_midSize:0,u_intensity:.65,u_bloom:.12,u_noiseTexture:noise}:{...sizing,u_colors:colors.map(getShaderColorFromString),u_colorsCount:colors.length,u_distortion:.9,u_swirl:.65,u_grainMixer:.04,u_grainOverlay:.025};
 const shader=new ShaderMount(element,rays?godRaysFragmentShader:meshGradientFragmentShader,uniforms,{alpha:false,antialias:false,powerPreference:'low-power'},settings.speed,18000,1,matchMedia('(max-width:699px)').matches?170000:420000);
 return shader;
}
