const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = 'enigma2026';

app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// ===== STATE =====
const users = new Map();
let chatEnabled = true;
let adminOnlyMode = false;
let decoderVisible = true;

// Ayna Oyunu
let mirrorGame = { active:false, question:'', correctAnswer:'', shiftKey:1, answers:new Map(), revealed:false };

// İsim Etkinliği
let nameActivity = { active:false, shiftKey:1, names:[] };

// Zincir Yarışması
let chainChallenge = {
  active: false,
  // Mevcut tur bilgisi
  currentRound: null,
  // { encoderSocketId, encoderName, encryptedText, cipher, key, plainText, solved: false, solverName: null }
  history: [],
  // Admin ilk mesajı atar, sonra yetkili kişi
  authorizedSocketId: null, // şu an mesaj atma yetkisi olan kişi (null = admin)
  authorizedName: null,
  pendingWinner: null, // admin onayı bekleyen kazanan { socketId, name }
};

const TU = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';
const TL = 'abcçdefgğhıijklmnoöprsştuüvyz';
const AL = TU.length;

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
const MORSE_REV = {
  '.-':'A','-...':'B','-.-.':'C','-.-..':'Ç','-..':'D','.':'E','..-.':'F','--.':'G','--.-.':'Ğ','....':'H','..':'I','.-..-':'İ','.---':'J','-.-':'K','.-..':'L','--':'M','-.':'N','---':'O','---.':'Ö','.--.':'P','.-.':'R','...':'S','.--..':'Ş','-':'T','..-':'U','..--':'Ü','...-':'V','-.--':'Y','--..':'Z','-----':'0','.----':'1','..---':'2','...--':'3','....-':'4','.....':'5','-....':'6','--...':'7','---..':'8','----.':'9'
};
function morseDecrypt(text) {
  return text.split(' ').map(code => code === '/' ? ' ' : (MORSE_REV[code] || code)).join('');
}

// Vigenère Şifresi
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

// Polybios Karesi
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
function binaryDecrypt(text) {
  return text.split(' ').map(b => { const n = parseInt(b, 2); return (!isNaN(n) && n > 0) ? String.fromCharCode(n) : b; }).join('');
}

// Anahtar Kelime Şifresi
function buildKeywordAlphabet(keyword) {
  const seen = new Set();
  let alpha = '';
  for (const c of keyword.toUpperCase()) {
    if (TU.includes(c) && !seen.has(c)) { seen.add(c); alpha += c; }
  }
  for (const c of TU) { if (!seen.has(c)) alpha += c; }
  return alpha;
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

// XOR Şifresi
function xorDecrypt(text, key) {
  const k = parseInt(key) || 1;
  return text.split(' ').map(hex => { const n = parseInt(hex, 16); return !isNaN(n) ? String.fromCharCode(n ^ k) : hex; }).join('');
}

function serverDecrypt(enc, cipher, key) {
  switch(cipher) {
    case 'caesar': return caesar(enc, -parseInt(key));
    case 'mirror': return mirrorCipher(enc);
    case 'reverse': return enc.split('').reverse().join('');
    case 'a1z26': return a1z26Decrypt(enc);
    case 'wordreverse': return wordReverse(enc);
    case 'railfence': return railFenceDecrypt(enc, key);
    case 'morse': return morseDecrypt(enc);
    case 'vigenere': return vigenereDecrypt(enc, key);
    case 'polybios': return polybiosDecrypt(enc);
    case 'binary': return binaryDecrypt(enc);
    case 'keyword': return keywordDecrypt(enc, key);
    case 'xor': return xorDecrypt(enc, key);
    default: return enc;
  }
}

function getUserList() {
  const list = [];
  users.forEach((u, sid) => list.push({ name:u.name, role:u.role, id:sid }));
  return list;
}
function adminIds() {
  const a = []; users.forEach((u,sid) => { if(u.role==='admin') a.push(sid); }); return a;
}
function studentCount() { return users.size - adminIds().length; }

function broadcastAdmin() {
  const d = {
    totalUsers: users.size, chatEnabled, adminOnlyMode, decoderVisible,
    nameActivity: { active:nameActivity.active, count:nameActivity.names.length, total:studentCount() },
    mirrorGame: { active:mirrorGame.active, revealed:mirrorGame.revealed, answeredCount:mirrorGame.answers.size, totalStudents:studentCount() },
    chainChallenge: {
      active: chainChallenge.active,
      authorizedName: chainChallenge.authorizedName,
      currentRound: chainChallenge.currentRound ? {
        encoderName: chainChallenge.currentRound.encoderName,
        encryptedText: chainChallenge.currentRound.encryptedText,
        cipher: chainChallenge.currentRound.cipher,
        key: chainChallenge.currentRound.key,
        plainText: chainChallenge.currentRound.plainText,
        solved: chainChallenge.currentRound.solved,
        solverName: chainChallenge.currentRound.solverName
      } : null,
      pendingWinner: chainChallenge.pendingWinner ? { name: chainChallenge.pendingWinner.name } : null,
      historyCount: chainChallenge.history.length
    }
  };
  adminIds().forEach(sid => io.to(sid).emit('admin-update', d));
}

io.on('connection', (socket) => {
  // --- GİRİŞ ---
  socket.on('join', (data) => {
    const role = (data.password === ADMIN_PASSWORD) ? 'admin' : 'student';
    users.set(socket.id, { name:data.name, role });
    socket.emit('role-assigned', { role, name:data.name });
    socket.emit('chat-status', { chatEnabled, adminOnlyMode });
    socket.emit('decoder-visibility', decoderVisible);

    if (mirrorGame.active && !mirrorGame.revealed) socket.emit('mirror-question', { question:mirrorGame.question, shiftKey:mirrorGame.shiftKey });
    if (nameActivity.active) { socket.emit('name-activity-start', { shiftKey:nameActivity.shiftKey }); socket.emit('encrypted-names-list', nameActivity.names.map(n=>({encryptedName:n.encryptedName}))); }
    if (chainChallenge.active) {
      socket.emit('chain-status', getChainPublicState());
    }

    io.emit('system-message', `${role==='admin'?'👑':'🔐'} Ajan "${data.name}" bağlandı`);
    io.emit('user-list', getUserList());
    broadcastAdmin();
  });

  // --- ŞİFRELİ MESAJ ---
  socket.on('encrypted-message', (data) => {
    const u = users.get(socket.id); if(!u) return;
    if(!chatEnabled) { socket.emit('system-message','🚫 Mesaj gönderme kapalı.'); return; }
    if(adminOnlyMode && u.role!=='admin') { socket.emit('system-message','🚫 Sadece admin mesaj gönderebilir.'); return; }
    const ts = new Date().toLocaleTimeString('tr-TR');
    const baseMsg = { sender:u.name, senderRole:u.role, encryptedText:data.encryptedText, timestamp:ts };
    // Admin'lere şifreleme yöntemi dahil gönder, öğrencilere yöntem gizli
    users.forEach((usr, sid) => {
      if(usr.role === 'admin') {
        io.to(sid).emit('encrypted-message', { ...baseMsg, cipher:data.cipher, key:data.key });
      } else {
        io.to(sid).emit('encrypted-message', baseMsg);
      }
    });
  });

  // --- SOHBET KONTROL ---
  socket.on('admin-toggle-chat', () => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; chatEnabled=!chatEnabled; io.emit('chat-status',{chatEnabled,adminOnlyMode}); io.emit('system-message', chatEnabled?'✅ Mesajlaşma açıldı.':'🔇 Mesajlaşma kapatıldı.'); broadcastAdmin(); });
  socket.on('admin-toggle-admin-only', () => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; adminOnlyMode=!adminOnlyMode; io.emit('chat-status',{chatEnabled,adminOnlyMode}); io.emit('system-message', adminOnlyMode?'👑 Sadece admin modu.':'✅ Herkes yazabilir.'); broadcastAdmin(); });
  socket.on('admin-kick', (tid) => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; const t=users.get(tid); if(!t) return; if(t.role==='admin'){socket.emit('system-message','⚠️ Admin atılamaz.');return;} io.to(tid).emit('kicked'); io.sockets.sockets.get(tid)?.disconnect(true); io.emit('system-message',`🚫 "${t.name}" çıkarıldı.`); });
  socket.on('admin-clear-chat', () => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; io.emit('clear-chat'); io.emit('system-message','🗑️ Sohbet temizlendi.'); });

  // --- DECODER GÖRÜNÜRLÜk ---
  socket.on('admin-toggle-decoder', () => {
    const u=users.get(socket.id); if(!u||u.role!=='admin') return;
    decoderVisible = !decoderVisible;
    io.emit('decoder-visibility', decoderVisible);
    io.emit('system-message', decoderVisible ? '🔓 Şifre Çözücü açıldı.' : '🔒 Şifre Çözücü gizlendi.');
    broadcastAdmin();
  });

  // --- ALFABE ---
  socket.on('admin-show-alphabet', (s) => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; io.emit('show-alphabet', parseInt(s)||1); });
  socket.on('admin-hide-alphabet', () => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; io.emit('hide-alphabet'); });

  // --- İSİM ETKİNLİĞİ ---
  socket.on('admin-start-names', (s) => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; nameActivity={active:true,shiftKey:parseInt(s)||1,names:[]}; io.emit('name-activity-start',{shiftKey:nameActivity.shiftKey}); io.emit('system-message',`📝 İsim Şifreleme başladı! +${nameActivity.shiftKey}`); broadcastAdmin(); });
  socket.on('submit-encrypted-name', (enc) => { const u=users.get(socket.id); if(!u||!nameActivity.active) return; if(nameActivity.names.find(n=>n.socketId===socket.id)){socket.emit('system-message','⚠️ Zaten gönderdiniz.');return;} nameActivity.names.push({name:u.name,encryptedName:enc,socketId:socket.id}); io.emit('encrypted-names-list',nameActivity.names.map(n=>({encryptedName:n.encryptedName}))); io.emit('system-message',`🔐 Şifreli isim gönderildi! (${nameActivity.names.length}/${studentCount()})`); broadcastAdmin(); });
  socket.on('admin-random-pick', () => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; if(!nameActivity.names.length){socket.emit('system-message','⚠️ Henüz isim yok.');return;} const i=Math.floor(Math.random()*nameActivity.names.length); io.emit('random-pick',{encryptedName:nameActivity.names[i].encryptedName,index:i}); io.emit('system-message',`🎲 Seçilen: "${nameActivity.names[i].encryptedName}"`); });
  socket.on('admin-reveal-names', () => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; io.emit('names-revealed',nameActivity.names.map(n=>({name:n.name,encryptedName:n.encryptedName}))); io.emit('system-message','🔓 İsimler açıldı!'); });
  socket.on('admin-stop-names', () => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; nameActivity={active:false,shiftKey:1,names:[]}; io.emit('name-activity-end'); io.emit('system-message','📝 İsim etkinliği bitti.'); broadcastAdmin(); });

  // --- AYNA OYUNU ---
  socket.on('admin-start-mirror', (d) => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; const s=parseInt(d.shiftKey)||1; const p=d.question.toUpperCase(); mirrorGame={active:true,question:`${p} (+${s} Şifreli hali nedir?)`,correctAnswer:caesar(p,s),shiftKey:s,answers:new Map(),revealed:false}; io.emit('mirror-question',{question:mirrorGame.question,shiftKey:s}); io.emit('system-message',`🪞 AYNA OYUNU! "${mirrorGame.question}"`); broadcastAdmin(); });
  socket.on('mirror-lock', (ans) => { const u=users.get(socket.id); if(!u||!mirrorGame.active||mirrorGame.revealed||mirrorGame.answers.has(socket.id)) return; mirrorGame.answers.set(socket.id,{name:u.name,answer:ans.toUpperCase()}); socket.emit('mirror-locked'); io.emit('system-message',`🔒 Cevap kilitlendi! (${mirrorGame.answers.size}/${studentCount()})`); broadcastAdmin(); });
  socket.on('admin-reveal-mirrors', () => { const u=users.get(socket.id); if(!u||u.role!=='admin'||!mirrorGame.active) return; mirrorGame.revealed=true; const r=[]; mirrorGame.answers.forEach(v=>r.push({name:v.name,answer:v.answer,correct:v.answer===mirrorGame.correctAnswer})); io.emit('mirror-reveal',{results:r,correctAnswer:mirrorGame.correctAnswer}); io.emit('system-message','🪞✨ AYNALAR AÇILDI!'); broadcastAdmin(); });
  socket.on('admin-stop-mirror', () => { const u=users.get(socket.id); if(!u||u.role!=='admin') return; mirrorGame={active:false,question:'',correctAnswer:'',shiftKey:1,answers:new Map(),revealed:false}; io.emit('mirror-end'); io.emit('system-message','🪞 Ayna oyunu bitti.'); broadcastAdmin(); });

  // ===== ZİNCİR YARIŞMASI =====
  socket.on('admin-start-chain', () => {
    const u = users.get(socket.id); if(!u||u.role!=='admin') return;
    chainChallenge = { active:true, currentRound:null, history:[], authorizedSocketId:null, authorizedName:null, pendingWinner:null };
    io.emit('chain-status', getChainPublicState());
    io.emit('system-message', '⛓️🔥 ZİNCİR YARIŞMASI BAŞLADI! Öğretmen ilk şifreli mesajı gönderiyor...');
    broadcastAdmin();
  });

  // Admin veya yetkili kişi şifreli mesaj gönderir
  socket.on('chain-send', (data) => {
    const u = users.get(socket.id); if(!u) return;
    if(!chainChallenge.active) return;
    // Yetki kontrolü: ya admin, ya da yetkili kişi
    const isAdmin = u.role === 'admin';
    const isAuthorized = chainChallenge.authorizedSocketId === socket.id;
    if(!isAdmin && !isAuthorized) { socket.emit('system-message','🚫 Bu turda mesaj gönderme yetkiniz yok.'); return; }

    const plain = serverDecrypt(data.encryptedText, data.cipher, data.key);

    chainChallenge.currentRound = {
      encoderSocketId: socket.id,
      encoderName: u.name,
      encryptedText: data.encryptedText,
      cipher: data.cipher,
      key: data.key,
      plainText: plain,
      solved: false,
      solverName: null
    };
    chainChallenge.pendingWinner = null;
    // Yetkiyi sıfırla (mesaj atıldı, artık çözülmeyi bekliyor)
    if(!isAdmin) {
      chainChallenge.authorizedSocketId = null;
      chainChallenge.authorizedName = null;
    }

    io.emit('chain-status', getChainPublicState());
    io.emit('system-message', `⛓️ ${u.name} şifreli mesaj gönderdi! Çözmeye çalışın!`);
    broadcastAdmin();
  });

  // Öğrenci çözüm denemesi
  socket.on('chain-guess', (guess) => {
    const u = users.get(socket.id); if(!u) return;
    if(!chainChallenge.active || !chainChallenge.currentRound || chainChallenge.currentRound.solved) return;
    // Kendisi göndermiş olamaz
    if(socket.id === chainChallenge.currentRound.encoderSocketId) { socket.emit('system-message','🚫 Kendi mesajınızı çözemezsiniz!'); return; }
    // Admin da deneyebilir ama genelde denemez

    const plain = chainChallenge.currentRound.plainText;
    const normalized = guess.toUpperCase().trim();
    const normalizedPlain = plain.toUpperCase().trim();

    if(normalized === normalizedPlain) {
      // DOĞRU!
      chainChallenge.currentRound.solved = true;
      chainChallenge.currentRound.solverName = u.name;
      chainChallenge.pendingWinner = { socketId: socket.id, name: u.name };
      io.emit('chain-solved', { solverName: u.name, plainText: plain });
      io.emit('system-message', `🏆 ${u.name} şifreyi çözdü! "${plain}" — Admin yetkilendirme bekleniyor...`);
      broadcastAdmin();
    } else {
      socket.emit('chain-wrong');
    }
  });

  // Admin kazananı yetkilendirir
  socket.on('admin-chain-authorize', () => {
    const u = users.get(socket.id); if(!u||u.role!=='admin') return;
    if(!chainChallenge.active || !chainChallenge.pendingWinner) return;

    const winner = chainChallenge.pendingWinner;
    chainChallenge.authorizedSocketId = winner.socketId;
    chainChallenge.authorizedName = winner.name;
    chainChallenge.history.push({...chainChallenge.currentRound});
    chainChallenge.currentRound = null;
    chainChallenge.pendingWinner = null;

    io.emit('chain-authorized', { name: winner.name });
    io.emit('chain-status', getChainPublicState());
    io.emit('system-message', `✨ ${winner.name} yetkilendirildi! Şimdi yeni bir mesaj şifrelesin!`);
    broadcastAdmin();
  });

  socket.on('admin-stop-chain', () => {
    const u = users.get(socket.id); if(!u||u.role!=='admin') return;
    chainChallenge = { active:false, currentRound:null, history:[], authorizedSocketId:null, authorizedName:null, pendingWinner:null };
    io.emit('chain-end');
    io.emit('system-message', '⛓️ Zincir Yarışması sona erdi!');
    broadcastAdmin();
  });

  function getChainPublicState() {
    return {
      active: chainChallenge.active,
      authorizedName: chainChallenge.authorizedName,
      currentRound: chainChallenge.currentRound ? {
        encoderName: chainChallenge.currentRound.encoderName,
        encryptedText: chainChallenge.currentRound.encryptedText,
        solved: chainChallenge.currentRound.solved,
        solverName: chainChallenge.currentRound.solverName
      } : null,
      pendingWinnerName: chainChallenge.pendingWinner?.name || null,
      historyCount: chainChallenge.history.length
    };
  }

  // --- BAĞLANTI KESİLMESİ ---
  socket.on('disconnect', () => {
    const u = users.get(socket.id);
    if(u) {
      users.delete(socket.id);
      mirrorGame.answers.delete(socket.id);
      if(chainChallenge.authorizedSocketId === socket.id) {
        chainChallenge.authorizedSocketId = null;
        chainChallenge.authorizedName = null;
        io.emit('system-message', `⚠️ Yetkili ajan "${u.name}" ayrıldı. Admin yeni tur başlatmalı.`);
        io.emit('chain-status', getChainPublicState());
      }
      io.emit('system-message', `🚨 "${u.name}" ayrıldı.`);
      io.emit('user-list', getUserList());
      broadcastAdmin();
    }
  });
});

server.listen(PORT, () => {
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║      DİJİTAL ENİGMA - ŞİFRELİ AĞ v3.0        ║');
  console.log('╚════════════════════════════════════════════════╝');
  console.log(`\n🚀 Server: http://localhost:${PORT}`);
  console.log(`🔑 Admin şifresi: ${ADMIN_PASSWORD}\n`);
});
