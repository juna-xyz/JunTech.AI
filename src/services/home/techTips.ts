import type { TechTip } from '../../types/index.ts';

export const TECH_TIPS: TechTip[] = [
  { id: 'ai-assumptions', text: { id: 'Minta AI menyebutkan asumsinya, lalu cek asumsi yang paling penting.', en: 'Ask the AI to list its assumptions, then check the most important ones.' } },
  { id: 'safety-otp', text: { id: 'Kode OTP hanya untukmu, dan petugas resmi tidak akan memintanya lewat chat.', en: 'An OTP code is only for you, and official staff will never ask for it in a chat.' } },
  { id: 'prompt-goal-context', text: { id: 'Tulis tujuan, konteks, dan format hasil di awal prompt agar jawabannya lebih tepat.', en: 'Put the goal, context, and output format at the top of your prompt for a precise answer.' } },
  { id: 'network-gateway-ping', text: { id: 'Kalau ping ke gateway gagal, masalahnya biasanya di jaringan lokal, bukan di internet.', en: 'If pinging the gateway fails, the fault is usually in your local network, not the internet.' } },
  { id: 'ai-verify-facts', text: { id: 'Jawaban AI bisa terdengar yakin padahal salah, jadi cek fakta penting ke sumber resmi.', en: 'AI can sound confident and still be wrong, so check key facts against official sources.' } },
  { id: 'safety-link-domain', text: { id: 'Sebelum mengeklik tautan, periksa nama domainnya, bukan hanya teks yang tampil.', en: 'Before you click a link, check the actual domain name, not just the text shown.' } },
  { id: 'prompt-example', text: { id: 'Beri satu contoh hasil yang kamu mau, karena contoh sering lebih jelas dari uraian.', en: 'Show one example of the result you want, since an example often says more than text.' } },
  { id: 'network-private-ip', text: { id: 'Alamat 192.168.x.x dan 10.x.x.x bersifat privat dan hanya berlaku di jaringan lokal.', en: 'Addresses like 192.168.x.x and 10.x.x.x are private and only work inside a local network.' } },
  { id: 'ai-no-secrets', text: { id: 'Jangan tempel kata sandi atau nomor identitas ke chatbot, meski obrolannya terasa pribadi.', en: 'Never paste passwords or ID numbers into a chatbot, even when the chat feels private.' } },
  { id: 'safety-two-step', text: { id: 'Aktifkan verifikasi dua langkah di akun penting, terutama email dan aplikasi perbankan.', en: 'Turn on two-step verification for important accounts, especially email and banking apps.' } },
  { id: 'prompt-ask-first', text: { id: 'Minta AI bertanya dulu kalau detail penting masih kurang sebelum mulai bekerja.', en: 'When key details are missing, ask the AI to check with you before it starts the task.' } },
  { id: 'network-nslookup', text: { id: 'Gunakan nslookup untuk mengecek apakah nama domain bisa diubah menjadi alamat IP.', en: 'Use nslookup to check whether a domain name resolves to an IP address through DNS.' } },
];
