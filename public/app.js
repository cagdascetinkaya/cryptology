/* ===== DİJİTAL ENİGMA v3 — Client ===== */
const socket = io();

// ===== DOM =====
const $ = id => document.getElementById(id);

// Giriş
const loginScreen = $('login-screen'), mainScreen = $('main-screen');
const nameInput = $('nameInput'), passInput = $('passInput'), joinBtn = $('joinBtn');

// Üst bar
const userBadge = $('userBadge'), onlineCount = $('onlineCount');
const agentTags = $('agentTags');

// Alfabe
const alphabetStrip = $('alphabetStrip'), alphaNormal = $('alphabetNormal'), alphaShifted = $('alphabetShifted');

// Sohbet
const chatMessages = $('chatMessages'), msgInput = $('msgInput');
const cipherSelect = $('cipherSelect'), shiftInput = $('shiftInput'), sendBtn = $('sendBtn');

// Decoder
const decoderBox = $('decoderBox'), decoderInput = $('decoderInput');
const decCipher = $('decCipher'), decShift = $('decShift'), decodeBtn = $('decodeBtn'), decoderResult = $('decoderResult');

// Admin
const adminPanel = $('adminPanel'), adminInfo = $('adminInfo');
const toggleChatBtn = $('toggleChatBtn'), toggleAdminBtn = $('toggleAdminBtn'), clearChatBtn = $('clearChatBtn');
const toggleDecoderBtn = $('toggleDecoderBtn');
const adminAlphaShift = $('adminAlphaShift'), showAlphaBtn = $('showAlphaBtn'), hideAlphaBtn = $('hideAlphaBtn');
const nameShift = $('nameShift'), startNamesBtn = $('startNamesBtn'), stopNamesBtn = $('stopNamesBtn');
const randomPickBtn = $('randomPickBtn'), revealNamesBtn = $('revealNamesBtn');
const mirrorWord = $('mirrorWord'), mirrorShiftIn = $('mirrorShift');
const startMirrorBtn = $('startMirrorBtn'), revealMirrorsBtn = $('revealMirrorsBtn'), stopMirrorBtn = $('stopMirrorBtn');
const startChainBtn = $('startChainBtn'), chainAdminInfo = $('chainAdminInfo');
const authorizeChainBtn = $('authorizeChainBtn'), stopChainBtn = $('stopChainBtn');

// İsim etkinliği
const nameActivityBar = $('nameActivityBar'), nameInstructions = $('nameInstructions');
const nameEncInput = $('nameEncInput'), submitNameBtn = $('submitNameBtn'), namesList = $('namesList');

// Ayna
const mirrorBar = $('mirrorBar'), mirrorQ = $('mirrorQ');
const mirrorAnsInput = $('mirrorAnsInput'), mirrorLockBtn = $('mirrorLockBtn'), mirrorResults = $('mirrorResults');

// Zincir
const chainBar = $('chainBar'), chainDisplay = $('chainDisplay');
const chainSendArea = $('chainSendArea'), chainMsgInput = $('chainMsgInput');
const chainCipher = $('chainCipher'), chainShiftIn = $('chainShift'), chainSendBtn = $('chainSendBtn');
const chainGuessArea = $('chainGuessArea'), chainGuessInput = $('chainGuessInput'), chainGuessBtn = $('chainGuessBtn');

// Keyword inputs
const keywordInput = $('keywordInput'), decKeyword = $('decKeyword'), chainKeyword = $('chainKeyword');

// Cipher input visibility
function updateCipherUI(selectEl, shiftEl, keywordEl) {
  const c = selectEl.value;
  const needsNum = ['caesar','railfence','xor'].includes(c);
  const needsKw = ['vigenere','keyword'].includes(c);
  shiftEl.classList.toggle('hidden', !needsNum);
  if(keywordEl) keywordEl.classList.toggle('hidden', !needsKw);
}
cipherSelect.addEventListener('change', () => updateCipherUI(cipherSelect, shiftInput, keywordInput));
decCipher.addEventListener('change', () => updateCipherUI(decCipher, decShift, decKeyword));
chainCipher.addEventListener('change', () => updateCipherUI(chainCipher, chainShiftIn, chainKeyword));

// ===== STATE =====
let myName = '', myRole = '', mySocketId = '';
const TU = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';
const TL = 'abcçdefgğhıijklmnoöprsştuüvyz';
const AL = TU.length;

// ===== ŞİFRELEME =====
function caesar(text, shift) {
  let r = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    let idx = TU.indexOf(c);
    if (idx !== -1) { r += TU[((idx+shift)%AL+AL)%AL]; continue; }
    idx = TL.indexOf(c);
    if (idx !== -1) { r += TL[((idx+shift)%AL+AL)%AL]; continue; }
    r += c;
  }
  return r;
}
function mirrorCipher(text) {
  let r = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    let idx = TU.indexOf(c);
    if (idx !== -1) { r += TU[AL-1-idx]; continue; }
    idx = TL.indexOf(c);
    if (idx !== -1) { r += TL[AL-1-idx]; continue; }
    r += c;
  }
  return r;
}

// ===== YENİ ŞİFRELEME YÖNTEMLERİ =====

// Rakam Şifresi (A1Z26)
function a1z26Encrypt(text) {
  let parts = [];
  for (const c of text) {
    let idx = TU.indexOf(c);
    if (idx !== -1) { parts.push(idx + 1); continue; }
    idx = TL.indexOf(c);
    if (idx !== -1) { parts.push(idx + 1); continue; }
    if (c === ' ') { parts.push('/'); continue; }
    parts.push(c);
  }
  return parts.join('-');
}
function a1z26Decrypt(text) {
  return text.split('-').map(p => {
    if (p === '/') return ' ';
    const n = parseInt(p);
    if (!isNaN(n) && n >= 1 && n <= AL) return TU[n - 1];
    return p;
  }).join('');
}

// Kelime Ters Çevirme
function wordReverse(text) {
  return text.split(' ').reverse().join(' ');
}

// Çit Şifresi (Rail Fence)
function railFenceEncrypt(text, rails) {
  rails = Math.max(2, Math.min(parseInt(rails) || 2, 10));
  const fence = Array.from({length: rails}, () => []);
  let rail = 0, dir = 1;
  for (const c of text) {
    fence[rail].push(c);
    if (rail === 0) dir = 1;
    else if (rail === rails - 1) dir = -1;
    rail += dir;
  }
  return fence.flat().join('');
}
function railFenceDecrypt(text, rails) {
  rails = Math.max(2, Math.min(parseInt(rails) || 2, 10));
  const n = text.length;
  const pattern = [];
  let rail = 0, dir = 1;
  for (let i = 0; i < n; i++) {
    pattern.push(rail);
    if (rail === 0) dir = 1;
    else if (rail === rails - 1) dir = -1;
    rail += dir;
  }
  const counts = new Array(rails).fill(0);
  pattern.forEach(r => counts[r]++);
  let idx = 0;
  const railChars = [];
  for (let r = 0; r < rails; r++) {
    railChars.push(text.slice(idx, idx + counts[r]).split(''));
    idx += counts[r];
  }
  const railIdx = new Array(rails).fill(0);
  let result = '';
  for (let i = 0; i < n; i++) {
    const r = pattern[i];
    result += railChars[r][railIdx[r]++];
  }
  return result;
}

// Morse Kodu
const MORSE_MAP = {
  'A':'.-','B':'-...','C':'-.-.','Ç':'-.-..','D':'-..','E':'.','F':'..-.','G':'--.','Ğ':'--.-.','H':'....','I':'..','İ':'.-..-','J':'.---','K':'-.-','L':'.-..','M':'--','N':'-.','O':'---','Ö':'---.','P':'.--.','R':'.-.','S':'...','Ş':'.--..','T':'-','U':'..-','Ü':'..--','V':'...-','Y':'-.--','Z':'--..','0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.'
};
const MORSE_REV = {};
for (const [k, v] of Object.entries(MORSE_MAP)) MORSE_REV[v] = k;

function morseEncrypt(text) {
  return text.toUpperCase().split('').map(c => c === ' ' ? '/' : (MORSE_MAP[c] || c)).join(' ');
}
function morseDecrypt(text) {
  return text.split(' ').map(code => code === '/' ? ' ' : (MORSE_REV[code] || code)).join('');
}

// Vigenère Şifresi
function vigenereEncrypt(text, keyword) {
  if (!keyword) return text;
  const kw = keyword.toUpperCase();
  let ki = 0, r = '';
  for (const c of text) {
    let idx = TU.indexOf(c);
    if (idx !== -1) { const kIdx = TU.indexOf(kw[ki % kw.length]); if (kIdx !== -1) { r += TU[(idx + kIdx) % AL]; ki++; } else r += c; continue; }
    idx = TL.indexOf(c);
    if (idx !== -1) { const kIdx = TU.indexOf(kw[ki % kw.length]); if (kIdx !== -1) { r += TL[(idx + kIdx) % AL]; ki++; } else r += c; continue; }
    r += c;
  }
  return r;
}
function vigenereDecrypt(text, keyword) {
  if (!keyword) return text;
  const kw = keyword.toUpperCase();
  let ki = 0, r = '';
  for (const c of text) {
    let idx = TU.indexOf(c);
    if (idx !== -1) { const kIdx = TU.indexOf(kw[ki % kw.length]); if (kIdx !== -1) { r += TU[((idx - kIdx) % AL + AL) % AL]; ki++; } else r += c; continue; }
    idx = TL.indexOf(c);
    if (idx !== -1) { const kIdx = TU.indexOf(kw[ki % kw.length]); if (kIdx !== -1) { r += TL[((idx - kIdx) % AL + AL) % AL]; ki++; } else r += c; continue; }
    r += c;
  }
  return r;
}

// Polybios Karesi (6x5 grid — 29 Türkçe harf)
function polybiosEncrypt(text) {
  let parts = [];
  for (const c of text) {
    let idx = TU.indexOf(c);
    if (idx === -1) idx = TL.indexOf(c);
    if (idx !== -1) { parts.push('' + (Math.floor(idx / 5) + 1) + ((idx % 5) + 1)); continue; }
    if (c === ' ') { parts.push('/'); continue; }
    parts.push(c);
  }
  return parts.join(' ');
}
function polybiosDecrypt(text) {
  return text.split(' ').map(p => {
    if (p === '/') return ' ';
    if (p.length === 2 && !isNaN(p)) {
      const idx = (parseInt(p[0]) - 1) * 5 + (parseInt(p[1]) - 1);
      if (idx >= 0 && idx < AL) return TU[idx];
    }
    return p;
  }).join('');
}

// İkili (Binary)
function binaryEncrypt(text) {
  return text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
}
function binaryDecrypt(text) {
  return text.split(' ').map(b => { const n = parseInt(b, 2); return (!isNaN(n) && n > 0) ? String.fromCharCode(n) : b; }).join('');
}

// Anahtar Kelime Şifresi (Keyword Cipher)
function buildKeywordAlphabet(keyword) {
  const seen = new Set();
  let alpha = '';
  for (const c of keyword.toUpperCase()) {
    if (TU.includes(c) && !seen.has(c)) { seen.add(c); alpha += c; }
  }
  for (const c of TU) { if (!seen.has(c)) alpha += c; }
  return alpha;
}
function keywordEncrypt(text, keyword) {
  if (!keyword) return text;
  const na = buildKeywordAlphabet(keyword);
  let r = '';
  for (const c of text) {
    let idx = TU.indexOf(c);
    if (idx !== -1) { r += na[idx]; continue; }
    idx = TL.indexOf(c);
    if (idx !== -1) { const naChar = na[idx]; r += TL[TU.indexOf(naChar)]; continue; }
    r += c;
  }
  return r;
}
function keywordDecrypt(text, keyword) {
  if (!keyword) return text;
  const na = buildKeywordAlphabet(keyword);
  let r = '';
  for (const c of text) {
    let idx = na.indexOf(c);
    if (idx !== -1 && TU.includes(c)) { r += TU[idx]; continue; }
    const tlIdx = TL.indexOf(c);
    if (tlIdx !== -1) { const upper = TU[tlIdx]; const origIdx = na.indexOf(upper); if (origIdx !== -1) { r += TL[origIdx]; continue; } }
    r += c;
  }
  return r;
}

// XOR Şifresi (hex çıktı)
function xorEncrypt(text, key) {
  const k = parseInt(key) || 1;
  return text.split('').map(c => (c.charCodeAt(0) ^ k).toString(16).padStart(4, '0')).join(' ');
}
function xorDecrypt(text, key) {
  const k = parseInt(key) || 1;
  return text.split(' ').map(hex => { const n = parseInt(hex, 16); return !isNaN(n) ? String.fromCharCode(n ^ k) : hex; }).join('');
}

function encrypt(text, cipher, key) {
  switch(cipher) {
    case 'caesar': return caesar(text, parseInt(key));
    case 'mirror': return mirrorCipher(text);
    case 'reverse': return text.split('').reverse().join('');
    case 'a1z26': return a1z26Encrypt(text);
    case 'wordreverse': return wordReverse(text);
    case 'railfence': return railFenceEncrypt(text, key);
    case 'morse': return morseEncrypt(text);
    case 'vigenere': return vigenereEncrypt(text, key);
    case 'polybios': return polybiosEncrypt(text);
    case 'binary': return binaryEncrypt(text);
    case 'keyword': return keywordEncrypt(text, key);
    case 'xor': return xorEncrypt(text, key);
  }
  return text;
}
function decrypt(text, cipher, key) {
  switch(cipher) {
    case 'caesar': return caesar(text, -parseInt(key));
    case 'mirror': return mirrorCipher(text);
    case 'reverse': return text.split('').reverse().join('');
    case 'a1z26': return a1z26Decrypt(text);
    case 'wordreverse': return wordReverse(text);
    case 'railfence': return railFenceDecrypt(text, key);
    case 'morse': return morseDecrypt(text);
    case 'vigenere': return vigenereDecrypt(text, key);
    case 'polybios': return polybiosDecrypt(text);
    case 'binary': return binaryDecrypt(text);
    case 'keyword': return keywordDecrypt(text, key);
    case 'xor': return xorDecrypt(text, key);
  }
  return text;
}

// ===== GİRİŞ =====
joinBtn.onclick = () => {
  const name = nameInput.value.trim();
  if (!name) return nameInput.focus();
  socket.emit('join', { name, password: passInput.value.trim() });
};
nameInput.addEventListener('keydown', e => { if(e.key==='Enter') joinBtn.click(); });
passInput.addEventListener('keydown', e => { if(e.key==='Enter') joinBtn.click(); });

socket.on('role-assigned', data => {
  myName = data.name; myRole = data.role; mySocketId = socket.id;
  loginScreen.classList.add('hidden');
  mainScreen.classList.remove('hidden');
  userBadge.textContent = `${data.role === 'admin' ? '👑' : '🔐'} ${data.name}`;
  if(data.role === 'admin') { userBadge.classList.add('admin'); adminPanel.classList.remove('hidden'); }
});

// ===== KULLANICI LİSTESİ (Ajan Bar — minimal) =====
socket.on('user-list', list => {
  onlineCount.textContent = list.length;
  agentTags.innerHTML = '';
  list.forEach(u => {
    const tag = document.createElement('span');
    tag.className = 'agent-tag' + (u.role==='admin'?' admin':'') + (u.id===socket.id?' me':'');
    tag.textContent = (u.role==='admin'?'👑 ':'') + u.name;
    agentTags.appendChild(tag);
  });
  // Kick listesi (admin)
  if(myRole === 'admin') {
    const kickList = $('kickList');
    kickList.innerHTML = '';
    list.filter(u=>u.role!=='admin').forEach(u => {
      const b = document.createElement('button');
      b.className = 'kick-btn';
      b.textContent = `✕ ${u.name}`;
      b.onclick = () => socket.emit('admin-kick', u.id);
      kickList.appendChild(b);
    });
  }
});

// ===== ALFABE ŞERİDİ =====
socket.on('show-alphabet', shift => {
  alphabetStrip.classList.remove('hidden');
  alphaNormal.innerHTML = ''; alphaShifted.innerHTML = '';
  for (let i = 0; i < AL; i++) {
    const s1 = document.createElement('span'); s1.textContent = TU[i]; alphaNormal.appendChild(s1);
    const s2 = document.createElement('span'); s2.textContent = TU[((i+shift)%AL+AL)%AL]; alphaShifted.appendChild(s2);
  }
});
socket.on('hide-alphabet', () => alphabetStrip.classList.add('hidden'));

// Admin alfabe kontrol
showAlphaBtn.onclick = () => socket.emit('admin-show-alphabet', adminAlphaShift.value);
hideAlphaBtn.onclick = () => socket.emit('admin-hide-alphabet');

// ===== SOHBET =====
function addMsg(html) {
  const d = document.createElement('div');
  d.innerHTML = html;
  chatMessages.appendChild(d.firstElementChild || d);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

sendBtn.onclick = () => {
  const text = msgInput.value.trim(); if(!text) return;
  const cipher = cipherSelect.value;
  const key = ['vigenere','keyword'].includes(cipher) ? keywordInput.value.trim() : shiftInput.value;
  const enc = encrypt(text, cipher, key);
  socket.emit('encrypted-message', { encryptedText: enc, cipher, key });
  msgInput.value = '';
};
msgInput.addEventListener('keydown', e => { if(e.key==='Enter') sendBtn.click(); });

const cipherNames = { caesar:'Sezar', mirror:'Ayna', reverse:'Ters', a1z26:'Rakam', wordreverse:'Kelime Ters', railfence:'Çit', morse:'Morse', vigenere:'Vigenère', polybios:'Polybios', binary:'Binary', keyword:'Anahtar Kelime', xor:'XOR' };
socket.on('encrypted-message', data => {
  const isMine = data.sender === myName;
  const senderCls = data.senderRole==='admin' ? 'admin-sender' : '';
  const metaText = (myRole === 'admin') ? `${cipherNames[data.cipher]||data.cipher} ${data.key?'+'+data.key:''} • ${data.timestamp}` : data.timestamp;
  addMsg(`<div class="msg ${isMine?'mine':'other'}"><span class="sender ${senderCls}">${data.senderRole==='admin'?'👑':'🔐'} ${data.sender}</span><div class="cipher-text">${escH(data.encryptedText)}</div><div class="meta">${metaText}</div></div>`);
});

socket.on('system-message', msg => {
  addMsg(`<div class="msg system">${escH(msg)}</div>`);
});

socket.on('clear-chat', () => { chatMessages.innerHTML = ''; });

socket.on('chat-status', data => {
  const canSend = data.chatEnabled && (!data.adminOnlyMode || myRole==='admin');
  msgInput.disabled = !canSend;
  sendBtn.disabled = !canSend;
  msgInput.placeholder = !data.chatEnabled ? '🔇 Mesaj kapalı' : data.adminOnlyMode && myRole!=='admin' ? '👑 Admin modu' : 'Mesajınızı yazın...';
});

// ===== DECODER GÖRÜNÜRLÜk =====
socket.on('decoder-visibility', visible => {
  if(myRole === 'admin') {
    // Admin her zaman görür
    decoderBox.classList.remove('hidden');
    toggleDecoderBtn.textContent = visible ? '🔒 Şifre Çözücüyü Gizle' : '🔓 Şifre Çözücüyü Göster';
  } else {
    if(visible) decoderBox.classList.remove('hidden');
    else decoderBox.classList.add('hidden');
  }
});

// Decoder
decodeBtn.onclick = () => {
  const text = decoderInput.value.trim(); if(!text) return;
  const cipher = decCipher.value;
  const key = ['vigenere','keyword'].includes(cipher) ? decKeyword.value.trim() : decShift.value;
  decoderResult.textContent = decrypt(text, cipher, key);
};

// ===== ADMIN KONTROLLER =====
toggleChatBtn.onclick = () => socket.emit('admin-toggle-chat');
toggleAdminBtn.onclick = () => socket.emit('admin-toggle-admin-only');
clearChatBtn.onclick = () => socket.emit('admin-clear-chat');
toggleDecoderBtn.onclick = () => socket.emit('admin-toggle-decoder');

// Admin update
socket.on('admin-update', d => {
  adminInfo.innerHTML = `Toplam: ${d.totalUsers} | Sohbet: ${d.chatEnabled?'✅':'🔇'} | Admin modu: ${d.adminOnlyMode?'✅':'❌'} | Decoder: ${d.decoderVisible?'✅':'🔒'}`;
  toggleChatBtn.textContent = d.chatEnabled ? '🔇 Mesajı Kapat' : '✅ Mesajı Aç';
  toggleAdminBtn.textContent = d.adminOnlyMode ? '✅ Herkese Aç' : '👑 Admin Modu';
  toggleDecoderBtn.textContent = d.decoderVisible ? '🔒 Şifre Çözücüyü Gizle' : '🔓 Şifre Çözücüyü Göster';

  // Chain admin bilgileri
  const cc = d.chainChallenge;
  if(cc && cc.active) {
    startChainBtn.classList.add('hidden');
    stopChainBtn.classList.remove('hidden');
    let info = '';
    if(cc.authorizedName) info += `<div><span class="label">Sıra: </span><span class="val">${escH(cc.authorizedName)}</span></div>`;
    if(cc.currentRound) {
      info += `<div><span class="label">Şifreli: </span><span class="val">${escH(cc.currentRound.encryptedText)}</span></div>`;
      info += `<div><span class="label">Yöntem: </span><span class="val">${cipherNames[cc.currentRound.cipher]||cc.currentRound.cipher} +${cc.currentRound.key||''}</span></div>`;
      info += `<div><span class="label">Çözümü: </span><span class="val">${escH(cc.currentRound.plainText)}</span></div>`;
      if(cc.currentRound.solved) info += `<div><span class="label">Çözen: </span><span class="val">🏆 ${escH(cc.currentRound.solverName)}</span></div>`;
    }
    info += `<div><span class="label">Tur: </span><span class="val">${cc.historyCount + (cc.currentRound?1:0)}</span></div>`;
    chainAdminInfo.innerHTML = info;
    chainAdminInfo.classList.remove('hidden');

    if(cc.pendingWinner) {
      authorizeChainBtn.classList.remove('hidden');
      authorizeChainBtn.textContent = `✅ ${cc.pendingWinner.name} Yetkilendir`;
    } else {
      authorizeChainBtn.classList.add('hidden');
    }
  } else {
    startChainBtn.classList.remove('hidden');
    stopChainBtn.classList.add('hidden');
    authorizeChainBtn.classList.add('hidden');
    chainAdminInfo.classList.add('hidden');
  }
});

// ===== İSİM ETKİNLİĞİ =====
startNamesBtn.onclick = () => socket.emit('admin-start-names', nameShift.value);
stopNamesBtn.onclick = () => socket.emit('admin-stop-names');
randomPickBtn.onclick = () => socket.emit('admin-random-pick');
revealNamesBtn.onclick = () => socket.emit('admin-reveal-names');

submitNameBtn.onclick = () => {
  const v = nameEncInput.value.trim(); if(!v) return;
  socket.emit('submit-encrypted-name', v);
  nameEncInput.disabled = true; submitNameBtn.disabled = true;
};

socket.on('name-activity-start', d => {
  nameActivityBar.classList.remove('hidden');
  nameInstructions.textContent = `İsminizi +${d.shiftKey} kaydırma ile şifreleyin ve gönderin!`;
  nameEncInput.disabled = false; submitNameBtn.disabled = false; nameEncInput.value = '';
  namesList.innerHTML = '';
});
socket.on('name-activity-end', () => { nameActivityBar.classList.add('hidden'); namesList.innerHTML=''; });

socket.on('encrypted-names-list', list => {
  namesList.innerHTML = '';
  list.forEach((n,i) => {
    const d = document.createElement('div');
    d.className = 'name-card'; d.id = 'nameCard'+i;
    d.textContent = n.encryptedName;
    namesList.appendChild(d);
  });
});

socket.on('random-pick', d => {
  document.querySelectorAll('.name-card').forEach(c=>c.classList.remove('picked'));
  const el = document.getElementById('nameCard'+d.index);
  if(el) { el.classList.add('picked'); el.scrollIntoView({behavior:'smooth',block:'nearest'}); }
});

socket.on('names-revealed', list => {
  namesList.innerHTML = '';
  list.forEach((n,i) => {
    const d = document.createElement('div');
    d.className = 'name-card revealed'; d.id = 'nameCard'+i;
    d.innerHTML = `${escH(n.encryptedName)}<span class="real">→ ${escH(n.name)}</span>`;
    namesList.appendChild(d);
  });
});

// ===== AYNA OYUNU =====
startMirrorBtn.onclick = () => socket.emit('admin-start-mirror', { question: mirrorWord.value, shiftKey: mirrorShiftIn.value });
revealMirrorsBtn.onclick = () => socket.emit('admin-reveal-mirrors');
stopMirrorBtn.onclick = () => socket.emit('admin-stop-mirror');

mirrorLockBtn.onclick = () => {
  const v = mirrorAnsInput.value.trim(); if(!v) return;
  socket.emit('mirror-lock', v);
};

socket.on('mirror-question', d => {
  mirrorBar.classList.remove('hidden');
  mirrorQ.textContent = d.question;
  mirrorAnsInput.value = ''; mirrorAnsInput.disabled = false; mirrorLockBtn.disabled = false;
  mirrorResults.innerHTML = '';
});
socket.on('mirror-locked', () => { mirrorAnsInput.disabled = true; mirrorLockBtn.disabled = true; mirrorLockBtn.textContent = '✅ Kilitlendi'; });
socket.on('mirror-reveal', d => {
  mirrorResults.innerHTML = `<div style="color:#0f0;font-weight:700;margin-bottom:4px">Doğru cevap: ${escH(d.correctAnswer)}</div>`;
  d.results.forEach(r => {
    mirrorResults.innerHTML += `<div class="mirror-res"><span>${escH(r.name)}</span><span class="ans">${escH(r.answer)}</span><span class="${r.correct?'correct':'wrong'}">${r.correct?'✅':'❌'}</span></div>`;
  });
});
socket.on('mirror-end', () => { mirrorBar.classList.add('hidden'); mirrorResults.innerHTML=''; mirrorLockBtn.textContent='🔒 Kilitle'; mirrorLockBtn.disabled=false; mirrorAnsInput.disabled=false; });

// ===== ZİNCİR YARIŞMASI =====
startChainBtn.onclick = () => socket.emit('admin-start-chain');
authorizeChainBtn.onclick = () => socket.emit('admin-chain-authorize');
stopChainBtn.onclick = () => socket.emit('admin-stop-chain');

// Zincir — şifreli mesaj gönder (yetkili kişi veya admin)
chainSendBtn.onclick = () => {
  const text = chainMsgInput.value.trim(); if(!text) return;
  const cipher = chainCipher.value;
  const key = ['vigenere','keyword'].includes(cipher) ? chainKeyword.value.trim() : chainShiftIn.value;
  const enc = encrypt(text, cipher, key);
  socket.emit('chain-send', { encryptedText: enc, cipher, key });
  chainMsgInput.value = '';
};

// Zincir — çözüm tahmini
chainGuessBtn.onclick = () => {
  const g = chainGuessInput.value.trim(); if(!g) return;
  socket.emit('chain-guess', g);
  chainGuessInput.value = '';
};
chainGuessInput.addEventListener('keydown', e => { if(e.key==='Enter') chainGuessBtn.click(); });

// Zincir durum güncelleme
socket.on('chain-status', state => {
  if(!state.active) { chainBar.classList.add('hidden'); chainSendArea.classList.add('hidden'); chainGuessArea.classList.add('hidden'); return; }
  chainBar.classList.remove('hidden');

  let html = '';
  if(state.currentRound) {
    html += `<div class="chain-info">${escH(state.currentRound.encoderName)} tarafından şifrelendi</div>`;
    html += `<div class="chain-encrypted">${escH(state.currentRound.encryptedText)}</div>`;
    if(state.currentRound.solved) {
      html += `<div class="chain-solved-banner">🏆 ${escH(state.currentRound.solverName)} çözdü!</div>`;
    }
  } else if(state.authorizedName) {
    html += `<div class="chain-info">✨ ${escH(state.authorizedName)} yeni mesajını hazırlıyor...</div>`;
  } else {
    html += `<div class="chain-info">Öğretmenin mesajı bekleniyor...</div>`;
  }
  html += `<div class="chain-info">Tur: ${state.historyCount + (state.currentRound?1:0)}</div>`;
  chainDisplay.innerHTML = html;

  // Gönderim alanı — admin ilk tur, sonra yetkili kişi
  const imAuthorized = (state.authorizedName === myName) || (myRole==='admin' && !state.authorizedName && !state.currentRound);
  if(imAuthorized && (!state.currentRound || state.currentRound.solved)) {
    // Sadece admin ilk turda veya yetkili kişi (tur bittiğinde) gönderebilir
    // Ama eğer round solved ise admin yetkilendirme yapacak, gönderim yok
    if(myRole === 'admin' && !state.authorizedName && !state.currentRound) {
      chainSendArea.classList.remove('hidden');
    } else if(state.authorizedName === myName && !state.currentRound) {
      chainSendArea.classList.remove('hidden');
    } else {
      chainSendArea.classList.add('hidden');
    }
  } else {
    chainSendArea.classList.add('hidden');
  }

  // Tahmin alanı — aktif round varsa, çözülmemişse, gönderen ben değilsem
  if(state.currentRound && !state.currentRound.solved && state.currentRound.encoderName !== myName) {
    chainGuessArea.classList.remove('hidden');
  } else {
    chainGuessArea.classList.add('hidden');
  }
});

socket.on('chain-solved', d => {
  // Banner zaten chain-status ile gösterilecek
});

socket.on('chain-authorized', d => {
  // Durumu chain-status hallediyor
});

socket.on('chain-wrong', () => {
  chainGuessInput.classList.add('chain-wrong-flash');
  chainGuessInput.placeholder = '❌ Yanlış! Tekrar dene...';
  setTimeout(() => { chainGuessInput.classList.remove('chain-wrong-flash'); chainGuessInput.placeholder = 'Çözümünüzü yazın...'; }, 600);
});

socket.on('chain-end', () => {
  chainBar.classList.add('hidden');
  chainSendArea.classList.add('hidden');
  chainGuessArea.classList.add('hidden');
  chainDisplay.innerHTML = '';
});

// ===== KICKED =====
socket.on('kicked', () => {
  document.body.innerHTML = '<div id="kickedOverlay"><div>🚫 Ağdan çıkarıldınız!<br><small>Sayfayı yenileyin.</small></div></div>';
});

// ===== UTIL =====
function escH(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
