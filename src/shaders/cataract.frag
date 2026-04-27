uniform sampler2D tDiffuse;
uniform vec2 resolution;
uniform float blurAmount;

varying vec2 vUv;

void main() {
    if (blurAmount <= 0.01) {
        gl_FragColor = texture2D(tDiffuse, vUv);
        return;
    }

    vec4 color = vec4(0.0);
    vec2 offset = blurAmount / resolution;

    // Matriks Gaussian Blur (Kernel 3x3 Approximation)
    color += texture2D(tDiffuse, vUv + vec2(-offset.x, -offset.y)) * 0.0625;
    color += texture2D(tDiffuse, vUv + vec2(0.0,       -offset.y)) * 0.125;
    color += texture2D(tDiffuse, vUv + vec2(offset.x,  -offset.y)) * 0.0625;

    color += texture2D(tDiffuse, vUv + vec2(-offset.x, 0.0))       * 0.125;
    color += texture2D(tDiffuse, vUv)                              * 0.25; // Center
    color += texture2D(tDiffuse, vUv + vec2(offset.x,  0.0))       * 0.125;

    color += texture2D(tDiffuse, vUv + vec2(-offset.x, offset.y))  * 0.0625;
    color += texture2D(tDiffuse, vUv + vec2(0.0,       offset.y))  * 0.125;
    color += texture2D(tDiffuse, vUv + vec2(offset.x,  offset.y))  * 0.0625;

    gl_FragColor = color;
}