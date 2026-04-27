uniform sampler2D tDiffuse;
uniform float maskRadius;
uniform float smoothWidth;

varying vec2 vUv;

void main() {
    vec4 texel = texture2D(tDiffuse, vUv);
    float dist = distance(vUv, vec2(0.5, 0.5));
    
    // Tunnel Vision (Hitam di pinggir)
    float mask = smoothstep(maskRadius, maskRadius - smoothWidth, dist);
    
    gl_FragColor = vec4(texel.rgb * mask, 1.0);
}