// v2.02 — VER O MÓDULO NA PAREDE DE VERDADE PELA CÂMERA (realidade aumentada, WebXR "immersive-ar" do Chrome do Android com ARCore).
// O módulo da biblioteca / do construtor (mesma forma 3D da Prévia) aparece no tamanho real: aponte para o chão perto da parede, apareça o anel
// laranja e toque para pôr; ele vira de frente para quem olha e fica na altura do piso dele (módulo superior no alto). Girar 15° e Pôr de novo.
// Só aparece no menu quando o aparelho diz que tem realidade aumentada (navigator.xr.isSessionSupported('immersive-ar')).
(function () {
  'use strict';
  let suportado = false;
  try { if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-ar').then(s => { suportado = !!s; }).catch(() => {}); } catch (e) {}
  const CSS = '#arOv{position:fixed;inset:0;z-index:80;pointer-events:none;font-family:system-ui,sans-serif}#arOv .arTop,#arOv .arBot{position:absolute;left:0;right:0;display:flex;gap:10px;align-items:center;padding:12px;pointer-events:auto}'
    + '#arOv .arTop{top:0;background:linear-gradient(#000a,#0000);color:#fff}#arOv .arTop b{flex:1;font-size:16px}#arOv .arBot{bottom:0;justify-content:center;background:linear-gradient(#0000,#000a)}'
    + '#arOv button{height:48px;padding:0 18px;border-radius:24px;border:0;font-weight:700;font-size:15px;background:#fff;color:#1f2937}#arOv button.pri{background:#2563eb;color:#fff}'
    + '#arOv .arDica{position:absolute;left:50%;top:76px;transform:translateX(-50%);background:#111827d0;color:#fff;padding:8px 14px;border-radius:10px;font-size:14px;text-align:center;max-width:90vw}';
  function montarMalha(mm, z) {   // mm, Z para cima, frente em -Y  ->  metros, Y para cima, frente em +Z
    const P = mm.pos, out = new Float32Array(P.length);
    for (let i = 0; i < P.length; i += 3) { out[i] = P[i] / 1000; out[i + 1] = (P[i + 2] + (z || 0)) / 1000; out[i + 2] = -P[i + 1] / 1000; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(out, 3)); g.setIndex(new THREE.BufferAttribute(mm.idx, 1)); g.computeVertexNormals();
    const mats = []; (mm.grupos || [['#b08a5a', 0, mm.idx.length / 3]]).forEach(gr => { g.addGroup(gr[1] * 3, gr[2] * 3, mats.length); mats.push(new THREE.MeshStandardMaterial({ color: gr[0], roughness: 0.75, metalness: 0.02, flatShading: true, side: THREE.DoubleSide })); });
    const grupo = new THREE.Group(); grupo.add(new THREE.Mesh(g, mats));
    if (mm.idx.length / 3 < 120000) { const eg = new THREE.EdgesGeometry(g, 28); grupo.add(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: 0x2f3542 }))); }
    return grupo;
  }
  async function abrir(m) {
    if (!suportado || !navigator.xr) { toast('Este aparelho não tem realidade aumentada no navegador (precisa do Chrome com ARCore)', 4500); return; }
    const mm = window.Biblioteca && Biblioteca.malhaMundo({ ref: m.ref, cm: m.cm, x: 0, y: 0, ang: 0, z: 0 }, 0);
    if (!mm) { toast('Este módulo não tem a forma 3D (atualize a biblioteca)', 3500); return; }
    if (!document.getElementById('arCss')) { const st = document.createElement('style'); st.id = 'arCss'; st.textContent = CSS; document.head.appendChild(st); }
    const ov = document.createElement('div'); ov.id = 'arOv';
    ov.innerHTML = '<div class="arTop"><b></b><button id="arX" type="button">Fechar</button></div><div class="arDica">Aponte para o chão perto da parede até aparecer o anel laranja e toque na tela para pôr o módulo</div><div class="arBot"><button id="arGir" type="button">Girar 15°</button><button id="arDe" type="button" class="pri">Pôr de novo</button></div>';
    ov.querySelector('b').textContent = (m.nome || 'Módulo') + ' · ' + Math.round(m.W) + ' × ' + Math.round(m.D) + ' × ' + Math.round(m.H) + ' mm';
    document.body.appendChild(ov);
    ov.querySelectorAll('.arTop,.arBot').forEach(e => e.addEventListener('beforexrselect', (ev) => ev.preventDefault()));   // tocar nos botões não põe o módulo
    let sessao = null, fonte = null; const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(innerWidth, innerHeight); renderer.xr.enabled = true;
    const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.01, 40);
    cena.add(new THREE.HemisphereLight(0xffffff, 0xbbbbbb, 2.2)); const sol = new THREE.DirectionalLight(0xffffff, 1.2); sol.position.set(1, 3, 2); cena.add(sol);
    const modulo = montarMalha(mm, m.z || 0); modulo.visible = false; cena.add(modulo);
    const anel = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.095, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf59e0b })); anel.matrixAutoUpdate = false; anel.visible = false; cena.add(anel);
    const fim = () => { try { renderer.setAnimationLoop(null); } catch (e) {} try { if (fonte) fonte.cancel(); } catch (e) {} try { renderer.dispose(); } catch (e) {} ov.remove(); };
    try {
      sessao = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay'], domOverlay: { root: ov } });
    } catch (e) { fim(); toast('Não abriu a câmera em realidade aumentada: ' + (e.message || e.name), 5000); return; }
    sessao.addEventListener('end', fim);
    renderer.xr.setReferenceSpaceType('local'); await renderer.xr.setSession(sessao);
    try { const viewer = await sessao.requestReferenceSpace('viewer'); fonte = await sessao.requestHitTestSource({ space: viewer }); } catch (e) { toast('O aparelho não achou o chão (hit-test): ' + e.message, 5000); }
    let giro = 0;
    const virar = () => { const c = renderer.xr.getCamera(), p = new THREE.Vector3().setFromMatrixPosition(c.matrixWorld); modulo.rotation.y = Math.atan2(p.x - modulo.position.x, p.z - modulo.position.z) + giro; };
    sessao.addEventListener('select', () => { if (!anel.visible) return; modulo.position.setFromMatrixPosition(anel.matrix); virar(); modulo.visible = true; const d = ov.querySelector('.arDica'); if (d) d.style.display = 'none'; });
    ov.querySelector('#arX').onclick = () => sessao.end();
    ov.querySelector('#arGir').onclick = () => { giro += Math.PI / 12; modulo.rotation.y += Math.PI / 12; };
    ov.querySelector('#arDe').onclick = () => { modulo.visible = false; giro = 0; const d = ov.querySelector('.arDica'); if (d) d.style.display = ''; };
    renderer.setAnimationLoop((t, frame) => {
      if (frame && fonte) { const ref = renderer.xr.getReferenceSpace(), r = frame.getHitTestResults(fonte); if (r.length) { const pose = r[0].getPose(ref); anel.visible = !!pose; if (pose) anel.matrix.fromArray(pose.transform.matrix); } else anel.visible = false; }
      renderer.render(cena, cam);
    });
  }
  window.AR = { disponivel: () => suportado, abrir: abrir, _t: { montarMalha } };
})();
