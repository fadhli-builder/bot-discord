const { log } = require('./log');

const WIB = 7 * 60 * 60 * 1000; // UTC+7


const JADWAL = {
  '07:00': 'Mowwninggg, Sobat ATUR! ☀️ Start your day with gratitude and a positive mindset. Have a great day!',
  '23:30': 'Guudd night, Sobat ATUR! 🌙 Its time to rest. Dont forget to pray and get enough sleep. See you tomorrow! ✨',
};

module.exports = function startReminderCron(client) {
  const kanalId = process.env.REMINDER_CHANNEL_ID;
  if (!kanalId) return log('Reminder cron NONAKTIF: REMINDER_CHANNEL_ID belum diisi');

  let terakhir = ''; 

  setInterval(async () => {
    const now = new Date(Date.now() + WIB);
    const waktu = now.toISOString().slice(11, 16); // "07:30"
    const kunci = now.toISOString().slice(0, 16);  // tanggal + jam:menit

    if (!JADWAL[waktu] || kunci === terakhir) return;
    terakhir = kunci;

    try {
      const ch = await client.channels.fetch(kanalId);
      await ch.send(JADWAL[waktu]);
      log(`Reminder ${waktu} terkirim`);
    } catch (e) {
      log(`Reminder error: ${e.message}`);
    }
  }, 30 * 1000); // cek tiap 30 detik

  log(`Reminder cron aktif: ${Object.keys(JADWAL).join(', ')} WIB`);
};