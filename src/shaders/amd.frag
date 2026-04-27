uniform sampler2D tDiffuse;
uniform float distortionStrength; // Efek Mleyot
uniform float scotomaRadius;      // Bintik Buta Tengah

varying vec2 vUv;

void main() {
    // ----------------------------------------------------
    // PERBAIKAN BUG: "Stop Kontak" Shader
    // Jika AMD mati (parameter = 0), lewati semua efek dan render aslinya
    if (distortionStrength <= 0.001 && scotomaRadius <= 0.001) {
        gl_FragColor = texture2D(tDiffuse, vUv);
        return;
    }
    // ----------------------------------------------------

    // 1. DISTORSI (Metamorphopsia)
    vec2 distortedUV = vUv;
    float dist = distance(vUv, vec2(0.5));
    
    // Gelombang Sinus di sekitar tengah
    float wave = sin(dist * 20.0 - 2.0);
    float influence = smoothstep(0.6, 0.0, dist); // Hanya mleyot di tengah
    
    distortedUV.x += wave * distortionStrength * influence * 0.05;
    distortedUV.y += wave * distortionStrength * influence * 0.05;

    vec4 texel = texture2D(tDiffuse, distortedUV);

    // 2. SCOTOMA (Bintik Hitam Tengah)
    float centerMask = 1.0; // Default warna jernih (mask = 1.0)
    
    // Hanya hitung bintik hitam jika radiusnya lebih dari 0
    if (scotomaRadius > 0.001) {
        centerMask = smoothstep(scotomaRadius, scotomaRadius + 0.1, dist);
    }

    gl_FragColor = vec4(texel.rgb * centerMask, 1.0);
}