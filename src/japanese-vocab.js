
const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const { db } = require('./db');
const { log } = require('./log');

const CHANNEL_ID = process.env.JAPANESE_VOCAB_CHANNEL_ID;
const WIB = 7 * 3600000;
const COLOR = 0x3498db;

// Database Jepang TERPISAH dari English
db.exec(`
CREATE TABLE IF NOT EXISTS jvocab_log (
  word TEXT NOT NULL,
  tanggal TEXT NOT NULL,
  PRIMARY KEY(word, tanggal)
);

CREATE TABLE IF NOT EXISTS jvocab_answer (
  user_id TEXT NOT NULL,
  username TEXT NOT NULL DEFAULT '',
  word TEXT NOT NULL,
  benar INTEGER NOT NULL,
  tanggal TEXT NOT NULL,
  PRIMARY KEY(user_id, word, tanggal)
);

CREATE TABLE IF NOT EXISTS jvocab_streak (
  user_id TEXT PRIMARY KEY,
  streak_kini INTEGER NOT NULL DEFAULT 0,
  streak_terpanjang INTEGER NOT NULL DEFAULT 0,
  tanggal_terakhir TEXT NOT NULL DEFAULT ''
);
`);

// Bank vocabulary Jepang
// jp = tulisan Jepang, romaji = Latin
const BANK = [
{jp:'食べる',romaji:'Taberu',arti:'Makan',jenis:'Verb',contoh:'私は毎日ご飯を食べます。',contohRomaji:'Watashi wa mainichi gohan o tabemasu.',terjemah:'Saya makan nasi setiap hari.'},
{jp:'飲む',romaji:'Nomu',arti:'Minum',jenis:'Verb',contoh:'水を飲みます。',contohRomaji:'Mizu o nomimasu.',terjemah:'Saya minum air.'},
{jp:'学校',romaji:'Gakkou',arti:'Sekolah',jenis:'Noun',contoh:'学校へ行きます。',contohRomaji:'Gakkou e ikimasu.',terjemah:'Saya pergi ke sekolah.'},
{jp:'先生',romaji:'Sensei',arti:'Guru',jenis:'Noun',contoh:'先生は優しいです。',contohRomaji:'Sensei wa yasashii desu.',terjemah:'Guru itu baik.'},
{jp:'友達',romaji:'Tomodachi',arti:'Teman',jenis:'Noun',contoh:'友達と話します。',contohRomaji:'Tomodachi to hanashimasu.',terjemah:'Saya berbicara dengan teman.'},
{jp:'勉強',romaji:'Benkyou',arti:'Belajar',jenis:'Noun',contoh:'日本語を勉強します。',contohRomaji:'Nihongo o benkyou shimasu.',terjemah:'Saya belajar bahasa Jepang.'},
{jp:'時間',romaji:'Jikan',arti:'Waktu',jenis:'Noun',contoh:'時間があります。',contohRomaji:'Jikan ga arimasu.',terjemah:'Saya punya waktu.'},
{jp:'今日',romaji:'Kyou',arti:'Hari ini',jenis:'Adverb',contoh:'今日は暑いです。',contohRomaji:'Kyou wa atsui desu.',terjemah:'Hari ini panas.'},
{jp:'明日',romaji:'Ashita',arti:'Besok',jenis:'Noun',contoh:'明日学校へ行きます。',contohRomaji:'Ashita gakkou e ikimasu.',terjemah:'Besok saya pergi ke sekolah.'},
{jp:'昨日',romaji:'Kinou',arti:'Kemarin',jenis:'Noun',contoh:'昨日映画を見ました。',contohRomaji:'Kinou eiga o mimashita.',terjemah:'Kemarin saya menonton film.'},
{jp:'大きい',romaji:'Ookii',arti:'Besar',jenis:'Adjective',contoh:'大きい犬がいます。',contohRomaji:'Ookii inu ga imasu.',terjemah:'Ada anjing besar.'},
{jp:'小さい',romaji:'Chiisai',arti:'Kecil',jenis:'Adjective',contoh:'小さい猫です。',contohRomaji:'Chiisai neko desu.',terjemah:'Ini kucing kecil.'},
{jp:'新しい',romaji:'Atarashii',arti:'Baru',jenis:'Adjective',contoh:'新しい本を買いました。',contohRomaji:'Atarashii hon o kaimashita.',terjemah:'Saya membeli buku baru.'},
{jp:'古い',romaji:'Furui',arti:'Lama atau tua',jenis:'Adjective',contoh:'古い車です。',contohRomaji:'Furui kuruma desu.',terjemah:'Ini mobil lama.'},
{jp:'楽しい',romaji:'Tanoshii',arti:'Menyenangkan',jenis:'Adjective',contoh:'日本語の勉強は楽しいです。',contohRomaji:'Nihongo no benkyou wa tanoshii desu.',terjemah:'Belajar bahasa Jepang menyenangkan.'},
{jp:'難しい',romaji:'Muzukashii',arti:'Sulit',jenis:'Adjective',contoh:'この問題は難しいです。',contohRomaji:'Kono mondai wa muzukashii desu.',terjemah:'Soal ini sulit.'},
{jp:'簡単',romaji:'Kantan',arti:'Mudah',jenis:'Adjective',contoh:'これは簡単です。',contohRomaji:'Kore wa kantan desu.',terjemah:'Ini mudah.'},
{jp:'行く',romaji:'Iku',arti:'Pergi',jenis:'Verb',contoh:'毎日学校へ行きます。',contohRomaji:'Mainichi gakkou e ikimasu.',terjemah:'Saya pergi ke sekolah setiap hari.'},
{jp:'来る',romaji:'Kuru',arti:'Datang',jenis:'Verb',contoh:'友達が来ます。',contohRomaji:'Tomodachi ga kimasu.',terjemah:'Teman datang.'},
{jp:'見る',romaji:'Miru',arti:'Melihat atau menonton',jenis:'Verb',contoh:'テレビを見ます。',contohRomaji:'Terebi o mimasu.',terjemah:'Saya menonton televisi.'},
{jp:'聞く',romaji:'Kiku',arti:'Mendengar atau bertanya',jenis:'Verb',contoh:'音楽を聞きます。',contohRomaji:'Ongaku o kikimasu.',terjemah:'Saya mendengarkan musik.'},
{jp:'読む',romaji:'Yomu',arti:'Membaca',jenis:'Verb',contoh:'本を読みます。',contohRomaji:'Hon o yomimasu.',terjemah:'Saya membaca buku.'},
{jp:'書く',romaji:'Kaku',arti:'Menulis',jenis:'Verb',contoh:'名前を書きます。',contohRomaji:'Namae o kakimasu.',terjemah:'Saya menulis nama.'},
{jp:'話す',romaji:'Hanasu',arti:'Berbicara',jenis:'Verb',contoh:'日本語を話します。',contohRomaji:'Nihongo o hanashimasu.',terjemah:'Saya berbicara bahasa Jepang.'},
{jp:'買う',romaji:'Kau',arti:'Membeli',jenis:'Verb',contoh:'パンを買います。',contohRomaji:'Pan o kaimasu.',terjemah:'Saya membeli roti.'},
{jp:'待つ',romaji:'Matsu',arti:'Menunggu',jenis:'Verb',contoh:'友達を待ちます。',contohRomaji:'Tomodachi o machimasu.',terjemah:'Saya menunggu teman.'},
{jp:'家',romaji:'Ie',arti:'Rumah',jenis:'Noun',contoh:'家に帰ります。',contohRomaji:'Ie ni kaerimasu.',terjemah:'Saya pulang ke rumah.'},
{jp:'会社',romaji:'Kaisha',arti:'Perusahaan atau kantor',jenis:'Noun',contoh:'会社で働きます。',contohRomaji:'Kaisha de hatarakimasu.',terjemah:'Saya bekerja di kantor.'},
{jp:'猫',romaji:'Neko',arti:'Kucing',jenis:'Noun',contoh:'猫が好きです。',contohRomaji:'Neko ga suki desu.',terjemah:'Saya suka kucing.'},
{jp:'犬',romaji:'Inu',arti:'Anjing',jenis:'Noun',contoh:'犬がいます。',contohRomaji:'Inu ga imasu.',terjemah:'Ada anjing.'},
{jp:'美味しい',romaji:'Oishii',arti:'Enak',jenis:'Adjective',contoh:'この料理は美味しいです。',contohRomaji:'Kono ryouri wa oishii desu.',terjemah:'Masakan ini enak.'},
{jp:'嬉しい',romaji:'Ureshii',arti:'Senang atau gembira',jenis:'Adjective',contoh:'とても嬉しいです。',contohRomaji:'Totemo ureshii desu.',terjemah:'Saya sangat senang.'}
];

const q = {
 log: db.prepare('INSERT OR IGNORE INTO jvocab_log VALUES (?,?)'),
 recent: db.prepare('SELECT word FROM jvocab_log WHERE tanggal >= ?'),
 answer: db.prepare('SELECT benar FROM jvocab_answer WHERE user_id=? AND word=? AND tanggal=?'),
 insert: db.prepare('INSERT INTO jvocab_answer VALUES (?,?,?,?,?)'),
 stat: db.prepare('SELECT SUM(benar) b,COUNT(*) total FROM jvocab_answer WHERE user_id=? AND tanggal>=?'),
 leaderboard: db.prepare(`
 SELECT a.user_id,a.username,SUM(a.benar) b,COUNT(*) total,
 COALESCE(s.streak_kini,0) streak,
 s.tanggal_terakhir tgl
 FROM jvocab_answer a LEFT JOIN jvocab_streak s ON s.user_id=a.user_id
 WHERE a.tanggal>=? GROUP BY a.user_id
 ORDER BY b DESC,total ASC LIMIT 10`),
 streak: db.prepare('SELECT * FROM jvocab_streak WHERE user_id=?'),
 upsert: db.prepare(`INSERT INTO jvocab_streak VALUES (?,?,?,?)
 ON CONFLICT(user_id) DO UPDATE SET
 streak_kini=excluded.streak_kini,
 streak_terpanjang=excluded.streak_terpanjang,
 tanggal_terakhir=excluded.tanggal_terakhir`)
};

function today(offset=0) {
 return new Date(Date.now()+WIB+offset*86400000).toISOString().slice(0,10);
}
function monday() {
 const d=new Date(Date.now()+WIB);
 const delta=d.getUTCDay()===0?6:d.getUTCDay()-1;
 return new Date(d.getTime()-delta*86400000).toISOString().slice(0,10);
}
function hash(s) {
 let h=2166136261;
 for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
 return h>>>0;
}
function random(seed) {
 return function(){
  seed|=0; seed=(seed+0x6D2B79F5)|0;
  let t=Math.imul(seed^(seed>>>15),1|seed);
  t=(t+Math.imul(t^(t>>>7),61|t))^t;
  return ((t^(t>>>14))>>>0)/4294967296;
 };
}
function makeQuestion(date,slot) {
 const used=new Set(q.recent.all(today(-14)).map(x=>x.word));
 const available=BANK.filter(x=>!used.has(x.jp));
 const pool=available.length>=2?available:BANK;
 const ordered=pool.slice().sort((a,b)=>a.jp.localeCompare(b.jp));
 const rnd=random(hash(date+':'+slot));
 const word=ordered[Math.floor(rnd()*ordered.length)];
 const wrong=BANK.filter(x=>x.jp!==word.jp).map(x=>x.arti);
 const choices=[word.arti];
 while(choices.length<4){
  const item=wrong.splice(Math.floor(rnd()*wrong.length),1)[0];
  if(!choices.includes(item))choices.push(item);
 }
 for(let i=choices.length-1;i>0;i--){
  const j=Math.floor(rnd()*(i+1));
  [choices[i],choices[j]]=[choices[j],choices[i]];
 }
 return {word,choices,correct:choices.indexOf(word.arti)};
}
function getQuestion(date,slot) {
 // Soal harian dipilih secara deterministic agar tombol tetap valid setelah restart
 const used=new Set(q.recent.all(today(-14)).map(x=>x.word));
 const ordered=BANK.filter(x=>!used.has(x.jp));
 const pool=ordered.length>=2?ordered:BANK;
 const first=pool.slice().sort((a,b)=>a.jp.localeCompare(b.jp));
 const word=first[hash(date+':'+slot)%first.length];
 const rnd=random(hash(date+':'+slot+':choices'));
 const wrong=BANK.filter(x=>x.jp!==word.jp).map(x=>x.arti);
 const choices=[word.arti];
 while(choices.length<4){
  const item=wrong.splice(Math.floor(rnd()*wrong.length),1)[0];
  if(!choices.includes(item))choices.push(item);
 }
 for(let i=3;i>0;i--){
  const j=Math.floor(rnd()*(i+1));
  [choices[i],choices[j]]=[choices[j],choices[i]];
 }
 return {word,choices,correct:choices.indexOf(word.arti)};
}
function recordStreak(id,date) {
 const old=q.streak.get(id);
 let current=1;
 if(old && old.tanggal_terakhir===date) current=old.streak_kini;
 else if(old && old.tanggal_terakhir===today(-1)) current=old.streak_kini+1;
 const record=Math.max(old?.streak_terpanjang||0,current);
 q.upsert.run(id,current,record,date);
 return current;
}
function buttons(date,slot,question) {
 const row=new ActionRowBuilder();
 question.choices.forEach((choice,i)=>{
  row.addComponents(new ButtonBuilder()
   .setCustomId('jvocab:jawab:'+date+':'+slot+':'+i)
   .setLabel(choice.slice(0,80)).setStyle(ButtonStyle.Primary));
 });
 return [row];
}
async function sendDaily(client) {
 if(!CHANNEL_ID){log('Japanese Quiz: JAPANESE_VOCAB_CHANNEL_ID belum diisi');return;}
 const date=today();
 const ch=await client.channels.fetch(CHANNEL_ID);
 await ch.send({embeds:[{
  title:'🇯🇵 Japanese Daily Quiz',
  description:'おはようございます！ Selamat pagi!\nHari ini ada 2 vocabulary Jepang untuk dipelajari.\nSetiap kata dilengkapi tulisan Jepang dan romaji.',
  color:COLOR,
  footer:{text:date+' • Skor dan streak: /jvocab'}
 }]});
 for(let slot=0;slot<2;slot++){
  const question=getQuestion(date,slot);
  q.log.run(question.word.jp,date);
  await ch.send({embeds:[{
   title:'Soal '+(slot+1)+'/2 — Apa arti kata ini?',
   description:'# '+question.word.jp+'\n**Romaji:** '+question.word.romaji+'\n**Jenis:** '+question.word.jenis,
   color:COLOR,
   footer:{text:'Pilih jawaban yang benar • Satu kesempatan per soal'}
  }],components:buttons(date,slot,question)});
 }
 log('Japanese Quiz: 2 soal terkirim.');
}
function msUntilMorning() {
 const now=new Date(Date.now()+WIB);
 const target=new Date(now);
 target.setUTCHours(7,0,0,0);
 if(target<=now)target.setUTCDate(target.getUTCDate()+1);
 return target-now;
}
function start(client) {
 function schedule(){
  const delay=msUntilMorning();
  log('Japanese Quiz aktif. Pengiriman berikutnya pukul 07:00 WIB.');
  setTimeout(async()=>{
   try{await sendDaily(client);}catch(e){log('Japanese Quiz error: '+e.message);}
   schedule();
  },delay);
 }
 schedule();
}
const command={
 data:new SlashCommandBuilder().setName('jvocab').setDescription('Cek skor dan leaderboard Japanese Quiz'),
 async execute(interaction){
  const since=monday();
  const stat=q.stat.get(interaction.user.id,since)||{};
  const st=q.streak.get(interaction.user.id);
  const todayDate=today();
  let streak='Belum ada streak. Jawab soal hari ini untuk memulai!';
  if(st?.streak_kini){
   const active=st.tanggal_terakhir===todayDate||st.tanggal_terakhir===today(-1);
   streak=active?'🔥 '+st.streak_kini+' hari (rekor '+st.streak_terpanjang+')':'💤 Padam — rekor '+st.streak_terpanjang+' hari';
  }
  const lb=q.leaderboard.all(since);
  const ranking=lb.length?lb.map((x,i)=>
   (i+1)+'. <@'+x.user_id+'> — '+x.b+' benar / '+x.total+' jawab · streak '+x.streak
  ).join('\n'):'Belum ada peserta minggu ini.';
  await interaction.reply({embeds:[{
   title:'🇯🇵 Japanese Quiz — Leaderboard',
   color:COLOR,
   fields:[
    {name:'Skor kamu minggu ini',value:(stat.total||0)+' jawaban · '+(stat.b||0)+' benar'},
    {name:'Streak kamu',value:streak},
    {name:'Leaderboard mingguan',value:ranking}
   ],
   footer:{text:'Leaderboard reset setiap Senin • Streak tidak ikut reset'}
  }]});
 },
 async handleButton(interaction){
  const parts=interaction.customId.split(':');
  if(parts[1]!=='jawab')return;
  const date=parts[2],slot=Number(parts[3]),choice=Number(parts[4]);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isInteger(slot)||slot<0||slot>1||!Number.isInteger(choice)||choice<0||choice>3){
   return interaction.reply({content:'Soal tidak valid.',flags:MessageFlags.Ephemeral});
  }
  const question=getQuestion(date,slot);
  const word=question.word;
  const previous=q.answer.get(interaction.user.id,word.jp,date);
  if(previous){
   return interaction.reply({content:'Kamu sudah menjawab soal ini!',flags:MessageFlags.Ephemeral});
  }
  const correct=choice===question.correct?1:0;
  try{
   q.insert.run(interaction.user.id,interaction.user.username,word.jp,correct,date);
  }catch(e){
   return interaction.reply({content:'Jawaban kamu sudah tercatat.',flags:MessageFlags.Ephemeral});
  }
  const streak=recordStreak(interaction.user.id,date);
  const explanation=
   '**'+word.jp+'** ('+word.romaji+')\n'+
   '**Arti:** '+word.arti+'\n'+
   '**Jenis:** '+word.jenis+'\n\n'+
   '**Contoh kalimat:**\n'+word.contoh+'\n'+
   '*'+word.contohRomaji+'*\n'+
   '**Terjemahan:** '+word.terjemah;
  await interaction.reply({
   content:(correct?'✅ Jawaban benar! +1 poin.':'❌ Belum tepat.')+
    ' 🔥 Streak: '+streak+' hari.',
  });
  await interaction.followUp({content:explanation,flags:MessageFlags.Ephemeral});
 }
};
module.exports={start,sendDaily,command};
