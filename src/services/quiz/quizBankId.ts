import type { QuizQuestion } from '../../types/index.ts';

export const QUIZ_QUESTIONS_ID: QuizQuestion[] = [
  {
    id: 1,
    channel: 'WhatsApp',
    scenarioContext: 'Simulasi Pesan WhatsApp Kurir Ekspedisi',
    senderTitle: 'Nomor Tak Dikenal (+62 821-XXXX-9901)',
    timestamp: 'Hari ini, 13:42 WIB',
    messageContent:
      'Paket J&T Anda atas nama Ibu Rahma tertahan di gudang logistik karena nama jalan tidak terbaca. Mohon unduh aplikasi cek resi resmi: LIHAT_FOTO_PAKET.apk dan pasang di ponsel agar paket dapat segera diantar kurir sore ini.',
    questionPrompt: 'Tindakan apa yang paling tepat dan aman untuk Anda lakukan?',
    options: [
      {
        id: 'opt-1a',
        text: 'Mengunduh dan memasang file .apk tersebut untuk memastikan isi paket Anda.',
        isSafe: false,
        feedbackExplanation:
          'Tindakan ini sangat berbahaya. File .apk dari pihak tak dikenal merupakan modus pencurian SMS/OTP perbankan yang dapat menyusup ke perangkat Anda.',
      },
      {
        id: 'opt-1b',
        text: 'Mengabaikan file, tidak memasangnya, dan memeriksa nomor resi melalui aplikasi atau website resmi ekspedisi.',
        isSafe: true,
        feedbackExplanation:
          'Pilihan tepat! Ekspedisi resmi tidak pernah meminta pelanggan mengunduh file .apk melalui pesan singkat untuk melacak paket.',
      },
      {
        id: 'opt-1c',
        text: 'Membalas pesan tersebut dengan mengirimkan foto KTP Anda agar kurir tahu identitas Anda.',
        isSafe: false,
        feedbackExplanation:
          'Tindakan ini berisiko tinggi. Jangan pernah mengirimkan dokumen identitas pribadi seperti KTP kepada nomor yang belum terverifikasi.',
      },
    ],
    learningTakeaway:
      'Kurir ekspedisi resmi hanya memberikan nomor resi teks untuk dilacak di web atau aplikasi resmi, bukan berkas .apk.',
    trapAnalysis: {
      tacticName: 'Umpan File APK Berbahaya',
      manipulationMechanism:
        'Pelaku memanfaatkan rasa penasaran dan kecemasan paket tertahan agar korban mengabaikan peringatan keamanan ponsel untuk menginstal aplikasi pencuri SMS/OTP.',
      safetyLesson:
        'Ekspedisi resmi tidak pernah meminta unduh APK lewat chat. Lacak status paket hanya via situs atau aplikasi resmi dengan memasukkan nomor resi.',
    },
  },
  {
    id: 2,
    channel: 'SMS',
    scenarioContext: 'Simulasi SMS Peringatan Rekening Bank',
    senderTitle: 'SMS dari: BANK-ALERT',
    timestamp: 'Kemarin, 09:15 WIB',
    messageContent:
      'PERINGATAN: Rekening Anda terdeteksi melakukan login tidak wajar di lokasi asing. Segera batalkan transaksi dan amankan akun Anda dalam 15 menit di http://bca-klik-verifikasi.xyz/login sebelum diblokir permanen.',
    questionPrompt: 'Bagaimana respons yang paling bijak dan aman?',
    options: [
      {
        id: 'opt-2a',
        text: 'Segera mengklik tautan tersebut karena takut uang di rekening terdebit dalam 15 menit.',
        isSafe: false,
        feedbackExplanation:
          'Berbahaya. Desakan waktu 15 menit adalah taktik rekayasa sosial agar korban panik dan memasukkan User ID serta PIN di situs palsu.',
      },
      {
        id: 'opt-2b',
        text: 'Tidak mengklik tautan, lalu memeriksa mutasi rekening langsung melalui aplikasi resmi Mobile Banking atau menghubungi Call Center resmi bank.',
        isSafe: true,
        feedbackExplanation:
          'Pilihan sangat aman! Anda memverifikasi kebenaran informasi melalui kanal resmi yang terpisah dari pesan mencurigakan.',
      },
      {
        id: 'opt-2c',
        text: 'Membagikan tautan tersebut ke media sosial untuk bertanya apakah situs tersebut asli.',
        isSafe: false,
        feedbackExplanation:
          'Kurang tepat. Menyebarkan tautan mencurigakan dapat membahayakan orang lain yang mungkin tidak sengaja mengetuknya.',
      },
    ],
    learningTakeaway:
      'Cermati domain: bank resmi menggunakan domain korporat terverifikasi (.com atau .co.id), bukan ekstensi murah seperti .xyz atau .site.',
    trapAnalysis: {
      tacticName: 'Urgensi Palsu & Domain Phishing',
      manipulationMechanism:
        'Menciptakan kepanikan dengan tenggat waktu 15 menit dan ancaman pemblokiran rekening untuk melumpuhkan nalar kritis korban agar memasukkan kredensial login.',
      safetyLesson:
        'Saat menerima desakan darurat dari pihak bank, abaikan tautan di pesan dan segera verifikasi mandiri melalui aplikasi m-banking atau call center resmi.',
    },
  },
  {
    id: 3,
    channel: 'Email',
    scenarioContext: 'Simulasi Email Tagihan Langganan Fiktif',
    senderTitle: 'Email dari: billing@support-cloudpay-invoice.com',
    timestamp: '2 hari lalu',
    messageContent:
      'Yth. Pelanggan, pembayaran otomatis langganan Premium Cloud Suite Anda sebesar Rp 850.000 telah berhasil didebit. Jika Anda tidak merasa melakukan transaksi ini, klik tombol "Batalkan dan Refund" di bawah ini.',
    questionPrompt: 'Langkah apa yang sebaiknya Anda ambil?',
    options: [
      {
        id: 'opt-3a',
        text: 'Mengklik tombol "Batalkan dan Refund" untuk menghentikan pemotongan saldo.',
        isSafe: false,
        feedbackExplanation:
          'Berbahaya. Tombol refund palsu dirancang untuk memancing Anda memasukkan data kartu kredit atau debit secara sukarela.',
      },
      {
        id: 'opt-3b',
        text: 'Memeriksa riwayat rekening bank Anda secara mandiri untuk mengecek apakah benar ada potongan, tanpa mengklik apa pun di email.',
        isSafe: true,
        feedbackExplanation:
          'Tepat sekali! Selalu jadikan mutasi rekening independen sebagai sumber kebenaran, bukan klaim dari email sepihak.',
      },
      {
        id: 'opt-3c',
        text: 'Mengirim balasan email berisi nomor kartu debit Anda untuk meminta bukti transaksi.',
        isSafe: false,
        feedbackExplanation:
          'Sangat berisiko! Jangan pernah mengirimkan nomor kartu debit atau informasi finansial melalui pesan email terbuka.',
      },
    ],
    learningTakeaway:
      'Penipuan invoice palsu mengandalkan rasa panik kehilangan uang. Cek mutasi rekening Anda langsung di aplikasi bank resmi.',
    trapAnalysis: {
      tacticName: 'Kecemasan Finansial & Umpan Refund',
      manipulationMechanism:
        'Menakut-nakuti korban dengan tagihan fiktif bernominal besar, lalu memancingnya mengklik tombol pembatalan untuk mencuri data kartu pembayaran.',
      safetyLesson:
        'Jadikan mutasi rekening resmi sebagai sumber kebenaran tunggal. Jangan pernah menekan tombol refund pada email tagihan yang tidak dikenali.',
    },
  },
  {
    id: 4,
    channel: 'Group Chat',
    scenarioContext: 'Simulasi Pesan Berantai Grup Chat Keluarga',
    senderTitle: 'Pesan diteruskan berkali-kali di Grup WhatsApp',
    timestamp: 'Kemarin, 19:30 WIB',
    messageContent:
      'Pemerintah bagikan bantuan saldo subsidi pendidikan Rp 500.000 untuk pelajar dan mahasiswa. Daftar sekarang sebelum kuota habis: http://subsidi-kuota-pendidikan.club/?daftar. Sebarkan ke 5 grup untuk klaim kode pencairan!',
    questionPrompt: 'Bagaimana sikap Anda terhadap pesan tersebut?',
    options: [
      {
        id: 'opt-4a',
        text: 'Meneruskan pesan ke 5 grup lain agar kuota pencairan segera aktif.',
        isSafe: false,
        feedbackExplanation:
          'Keliru. Menyebarkan pesan berantai phishing membuat keluarga dan rekan Anda ikut berisiko menjadi korban pencurian data.',
      },
      {
        id: 'opt-4b',
        text: 'Membuka tautan dan mengisi data nomor HP serta nomor rekening bank Anda.',
        isSafe: false,
        feedbackExplanation:
          'Sangat berbahaya. Situs undian atau subsidi palsu mengumpulkan nomor telepon dan rekening untuk penipuan lanjutan.',
      },
      {
        id: 'opt-4c',
        text: 'Mengingatkan anggota grup bahwa pesan tersebut hoaks/phishing dan mencari info resmi di situs web kementerian terkait (misalnya .go.id).',
        isSafe: true,
        feedbackExplanation:
          'Hebat! Anda memutus rantai penyebaran rekayasa sosial dan ikut mengedukasi lingkungan terdekat Anda.',
      },
    ],
    learningTakeaway:
      'Bantuan pemerintah resmi disalurkan melalui portal resmi berakhiran .go.id, bukan domain umum seperti .club.',
    trapAnalysis: {
      tacticName: 'Umpan Hadiah & Rantai Sosial',
      manipulationMechanism:
        'Memanfaatkan iming-iming subsidi pendidikan gratis dan menyaratkan forward ke grup chat agar tautan phishing menyebar cepat lewat kepercayaan keluarga.',
      safetyLesson:
        'Informasi bantuan pemerintah resmi hanya dipublikasikan di domain .go.id dan tidak pernah mensyaratkan pesan berantai ke grup chat.',
    },
  },
  {
    id: 5,
    channel: 'Telegram',
    scenarioContext: 'Simulasi Peniruan Akun Rekan / Pimpinan Kerja',
    senderTitle: 'Akun Telegram Baru dengan Foto Rekan Kerja',
    timestamp: 'Hari ini, 10:05 WIB',
    messageContent:
      'Halo, ini nomor darurat saya yang baru, HP utama lagi diservis. Lagi ada keperluan mendesak banget untuk bayar vendor kantor, m-banking saya belum bisa dipindah ke HP ini. Boleh pinjam transfer 2 juta dulu ke rekening vendor? Sore nanti langsung saya ganti.',
    questionPrompt: 'Apa tindakan paling bijak sebelum melakukan transfer uang?',
    options: [
      {
        id: 'opt-5a',
        text: 'Langsung mentransfer uang karena melihat foto profilnya adalah rekan kerja yang Anda kenal baik.',
        isSafe: false,
        feedbackExplanation:
          'Tindakan gegabah. Foto profil media sosial sangat mudah disalin oleh pelaku penipuan identitas (impersonation).',
      },
      {
        id: 'opt-5b',
        text: 'Menghubungi rekan kerja tersebut melalui panggilan suara di nomor lama atau menemuinya langsung untuk mengonfirmasi permintaan.',
        isSafe: true,
        feedbackExplanation:
          'Langkah tepat! Selalu lakukan verifikasi dua arah (out-of-band verification) sebelum mentransfer dana atas permintaan darurat.',
      },
      {
        id: 'opt-5c',
        text: 'Mentransfer separuh dari nominal yang diminta untuk berjaga-jaga.',
        isSafe: false,
        feedbackExplanation:
          'Tetap berisiko rugi finansial. Kunci utamanya adalah memastikan keaslian identitas terlebih dahulu, bukan mengurangi nominalnya.',
      },
    ],
    learningTakeaway:
      'Taktik peniruan memanfaatkan rasa sungkan dan empati. Hubungi nomor lama rekan Anda melalui panggilan suara langsung sebelum mengirim dana.',
    trapAnalysis: {
      tacticName: 'Peniruan Identitas Rekan Kerja',
      manipulationMechanism:
        'Mencuri foto profil rekan kerja untuk membangun kepercayaan kilat, lalu membuat alasan darurat palsu agar korban segera mentransfer uang tanpa konfirmasi.',
      safetyLesson:
        'Always verify: lakukan verifikasi dua arah lewat panggilan suara ke nomor lama atau tatap muka langsung sebelum mengirim dana ke akun baru.',
    },
  },
  {
    id: 6,
    channel: 'WhatsApp',
    scenarioContext: 'Simulasi Undangan Nikah Digital (.APK)',
    senderTitle: 'Nomor Tak Dikenal (+62 852-XXXX-7741)',
    timestamp: 'Hari ini, 16:20 WIB',
    messageContent:
      'Assalamualaikum, kami sekeluarga mengundang Bapak/Ibu untuk hadir di acara pernikahan kami minggu depan. Berikut surat undangan digital resminya: UNDANGAN_PERNIKAHAN_DIGITAL.apk (4.2 MB). Mohon dibuka ya agar tampil lokasi acaranya.',
    questionPrompt: 'Apa keputusan paling aman saat menerima undangan berbentuk file .apk?',
    options: [
      {
        id: 'opt-6a',
        text: 'Memasang file .apk karena pengirimnya mengucapkan salam dan menyertakan ukuran file kecil.',
        isSafe: false,
        feedbackExplanation:
          'Berbahaya! Pelaku sering memakai salam sopan dan tema pernikahan agar korban lengah dan menginstal aplikasi berbahaya.',
      },
      {
        id: 'opt-6b',
        text: 'Tidak mengunduh atau memasang file .apk, lalu blokir/abaikan jika tidak mengenal pengirim, atau konfirmasi via panggilan suara jika mengaku kenalan.',
        isSafe: true,
        feedbackExplanation:
          'Tepat! Undangan digital sah berupa halaman web, gambar (.jpg/.png), atau PDF aman, tidak pernah berupa berkas installer .apk.',
      },
      {
        id: 'opt-6c',
        text: 'Meneruskan file .apk tersebut ke saudara Anda agar mereka membantu membukanya di HP lain.',
        isSafe: false,
        feedbackExplanation:
          'Berisiko! Meneruskan file malware hanya memindahkan ancaman pembajakan SMS/OTP ke perangkat anggota keluarga Anda.',
      },
    ],
    learningTakeaway:
      'Undangan acara resmi tidak pernah berbentuk file .apk. Tolak instalasi aplikasi dari luar Play Store/App Store resmi.',
    trapAnalysis: {
      tacticName: 'Social Engineering Momen Bahagia (.APK)',
      manipulationMechanism:
        'Memanfaatkan rasa sungkan dan antusiasme sosial dari undangan pernikahan agar korban menekan tombol "Install anyway" untuk menyusupkan trojan pencuri OTP.',
      safetyLesson:
        'Jangan pernah membuka atau memasang file berekstensi .apk dari pesan WhatsApp, meskipun memakai judul undangan nikah atau surat resmi.',
    },
  },
  {
    id: 7,
    channel: 'QRIS',
    scenarioContext: 'Simulasi Stiker QRIS Palsu (Timpa Kode Bayar)',
    senderTitle: 'Stiker QRIS Terlihat Menumpuk di Meja Kasir / Kotak Amal',
    timestamp: 'Hari ini, 12:10 WIB',
    messageContent:
      'Saat Anda hendak membayar kopi seharga Rp 28.000 dengan memindai stiker QRIS yang agak terkelupas dan menempel di atas papan akrilik meja kasir, layar aplikasi m-banking menampilkan nama merchant "TOKO AKSESORIS ABADI" alih-alih nama kedai kopi tersebut.',
    questionPrompt: 'Bagaimana langkah paling aman sebelum menekan tombol Bayar/PIN?',
    options: [
      {
        id: 'opt-7a',
        text: 'Tetap memasukkan PIN karena kode QR ada di depan kasir kedai kopi.',
        isSafe: false,
        feedbackExplanation:
          'Keliru! Stiker QRIS sering ditempel ulang (ditimpa) oleh oknum tak bertanggung jawab agar dana masuk ke rekening pelaku.',
      },
      {
        id: 'opt-7b',
        text: 'Batalkan konfirmasi, tunjukkan nama merchant yang berbeda tersebut ke kasir, dan minta kode QRIS resmi langsung dari layar EDC/kasir.',
        isSafe: true,
        feedbackExplanation:
          'Sangat tepat! Selalu cocokkan nama merchant dan kota yang tampil di layar konfirmasi pembayaran sebelum memasukkan PIN.',
      },
      {
        id: 'opt-7c',
        text: 'Mentransfer Rp 1.000 dulu ke QRIS tersebut untuk mengetes apakah kasir menerimanya.',
        isSafe: false,
        feedbackExplanation:
          'Tidak diperlukan dan tetap berisiko mengirim dana ke pelaku. Konfirmasi langsung ke kasir jauh lebih cepat dan aman.',
      },
    ],
    learningTakeaway:
      'Periksa nama merchant di layar aplikasi e-wallet/m-banking setiap kali memindai QRIS sebelum memasukkan PIN.',
    trapAnalysis: {
      tacticName: 'Penimpaan Stiker QRIS (Quishing)',
      manipulationMechanism:
        'Pelaku menempelkan stiker QRIS miliknya di atas stiker QRIS asli di tempat ramai dan mengandalkan kebiasaan pembeli yang jarang membaca nama merchant sebelum bayar.',
      safetyLesson:
        'Selalu verifikasi kecocokan nama merchant pada layar konfirmasi QRIS, dan waspadai stiker fisik yang tampak baru ditempel di atas kode lain.',
    },
  },
  {
    id: 8,
    channel: 'Telegram',
    scenarioContext: 'Simulasi Lowongan Kerja Paruh Waktu Like/Follow Fiktif',
    senderTitle: 'Akun Telegram "HRD Rekrutmen Digital Nusantara"',
    timestamp: 'Kemarin, 15:40 WIB',
    messageContent:
      'Selamat! Anda terpilih untuk kerja remote fleksibel cukup Like & Subscribe video berhadiah komisi Rp 50.000/tugas. Tugas pertama cair ke saldo Anda! Untuk membuka tugas VIP berbayar Rp 500.000, silakan deposit modal awal Rp 300.000 ke rekening koordinator.',
    questionPrompt: 'Bagaimana menilai tawaran kerja paruh waktu seperti ini?',
    options: [
      {
        id: 'opt-8a',
        text: 'Segera menyetor Rp 300.000 karena tugas awal sebelumnya benar-benar cair.',
        isSafe: false,
        feedbackExplanation:
          'Waspada! Komisi kecil di awal hanyalah umpan untuk membangun kepercayaan sebelum pelaku kabur membawa deposit besar.',
      },
      {
        id: 'opt-8b',
        text: 'Menolak menyetor uang modal, menghentikan komunikasi, dan memblokir grup tugas tersebut.',
        isSafe: true,
        feedbackExplanation:
          'Keputusan cerdas! Pekerjaan sah membayar pekerjanya, bukan meminta pekerja menyetor uang deposit berjenjang.',
      },
      {
        id: 'opt-8c',
        text: 'Meminta teman Anda ikut bergabung supaya sama-sama mendapat komisi tugas pertama.',
        isSafe: false,
        feedbackExplanation:
          'Berbahaya! Mengajak orang lain masuk ke skema penipuan tugas online berpotensi menjerumuskan mereka ke kerugian yang lebih besar.',
      },
    ],
    learningTakeaway:
      'Lowongan kerja asli tidak pernah meminta karyawan mentransfer uang deposit, aktivasi akun, atau tebusan tugas.',
    trapAnalysis: {
      tacticName: 'Task Scam & Umpan Komisi Awal',
      manipulationMechanism:
        'Memberikan pembayaran kecil di awal agar terlihat nyata, lalu mengunci "penarikan" dan meminta setoran modal makin besar secara psikologis (sunk cost fallacy).',
      safetyLesson:
        'Pekerjaan legal tidak pernah meminta kandidat menyetor uang terlebih dahulu. Segera keluar dan blokir saat diminta deposit.',
    },
  },
  {
    id: 9,
    channel: 'SMS',
    scenarioContext: 'Simulasi Penawaran Pinjaman Online Ilegal Kilat',
    senderTitle: 'SMS dari: DANA-CAIR-KILAT',
    timestamp: 'Hari ini, 08:50 WIB',
    messageContent:
      'BUTUH DANA MENDESAK? Limit Rp 15 Juta langsung cair 5 menit TANPA BI Checking, cukup foto KTP & izinkan akses kontak. Unduh aplikasi langsung di https://dana-cepat-resmi.top/app sekarang juga!',
    questionPrompt: 'Mengapa penawaran pinjaman seperti ini harus dihindari?',
    options: [
      {
        id: 'opt-9a',
        text: 'Aman dicoba asalkan meminjam nominal paling kecil terlebih dahulu.',
        isSafe: false,
        feedbackExplanation:
          'Berisiko besar! Pinjol ilegal menyedot daftar kontak dan galeri ponsel sejak aplikasi dipasang untuk mengintimidasi Anda.',
      },
      {
        id: 'opt-9b',
        text: 'Mengabaikan tautan .top tersebut dan hanya mengecek layanan pinjaman berizin resmi melalui daftar OJK (kontak OJK 157).',
        isSafe: true,
        feedbackExplanation:
          'Tepat! Selalu pastikan legalitas fintech melalui kanal resmi OJK dan hindari mengunduh aplikasi keuangan di luar toko aplikasi resmi.',
      },
      {
        id: 'opt-9c',
        text: 'Mengirimkan foto KTP lewat SMS agar bisa menanyakan bunga bulanannya lebih dulu.',
        isSafe: false,
        feedbackExplanation:
          'Berbahaya! Foto KTP sangat rawan disalahgunakan untuk membuka akun pinjaman fiktif atas nama Anda.',
      },
    ],
    learningTakeaway:
      'Pinjol ilegal memakai tautan unduhan langsung (bukan toko aplikasi resmi), domain murah (.top/.xyz), dan menuntut izin akses kontak/galeri.',
    trapAnalysis: {
      tacticName: 'Umpan Dana Instan & Pencurian Data Kontak',
      manipulationMechanism:
        'Menawarkan persetujuan instan tanpa syarat resmi untuk menjerat korban yang terdesak biaya, lalu menyalahgunakan akses kontak HP sebagai alat teror.',
      safetyLesson:
        'Cek legalitas lembaga keuangan lewat situs resmi OJK atau telepon OJK 157 sebelum membagikan data KTP.',
    },
  },
  {
    id: 10,
    channel: 'WhatsApp',
    scenarioContext: 'Simulasi Akun WhatsApp Keluarga Dibajak',
    senderTitle: 'Kontak Tersimpan "Mas Andi (Kakak)"',
    timestamp: 'Malam ini, 21:14 WIB',
    messageContent:
      'Dik, tolongin kakak sebentar, ATM kakak keblokir pas di RS. Tolong transfer 1,5 juta ke rekening BRI teman kakak dulu a.n. Dedi Pratama nanti habis pulang kakak ganti. Jangan ditelepon ya lagi di ruang UGD gak boleh angkat telpon.',
    questionPrompt: 'Tindakan verifikasi apa yang paling aman dilakukan?',
    options: [
      {
        id: 'opt-10a',
        text: 'Langsung transfer karena pengirimnya adalah nomor WhatsApp kakak kandung Anda sendiri.',
        isSafe: false,
        feedbackExplanation:
          'Berbahaya! Akun WhatsApp asli bisa dibajak lewat pencurian kode OTP sehingga pelaku memakai nomor dan riwayat chat asli korban.',
      },
      {
        id: 'opt-10b',
        text: 'Hubungi kakak lewat panggilan telepon seluler biasa (non-WA) atau hubungi anggota keluarga lain yang serumah untuk memastikan kondisinya.',
        isSafe: true,
        feedbackExplanation:
          'Langkah tepat! Alasan "jangan ditelepon" dan rekening atas nama orang lain adalah ciri klasik akun WA yang sedang diambil alih pelaku.',
      },
      {
        id: 'opt-10c',
        text: 'Meminta pengirim mengirimkan kode OTP SMS kakak Anda sebagai bukti kepemilikan akun.',
        isSafe: false,
        feedbackExplanation:
          'Keliru dan membingungkan! Verifikasi identitas dilakukan lewat saluran terpisah (telepon biasa atau kontak keluarga lain), bukan lewat OTP.',
      },
    ],
    learningTakeaway:
      'Waspadai pesan darurat dari akun keluarga yang melarang ditelepon dan meminta transfer ke rekening atas nama pihak lain.',
    trapAnalysis: {
      tacticName: 'Pembajakan Akun Keluarga & Larangan Telepon',
      manipulationMechanism:
        'Memakai akun WhatsApp keluarga yang sudah diambil alih untuk memicu kepanikan darurat medis, sambil memblokir verifikasi suara dengan alasan di ruang UGD.',
      safetyLesson:
        'Bila keluarga meminta uang mendadak lewat chat namun menolak ditelepon dan memakai rekening berbeda, wajib verifikasi lewat telepon seluler biasa atau kerabat lain.',
    },
  },
  {
    id: 11,
    channel: 'Group Chat',
    scenarioContext: 'Simulasi Grup Investasi Profit Harian Instan',
    senderTitle: 'Grup Telegram "Komunitas Trading Profit Amanah"',
    timestamp: 'Hari ini, 11:05 WIB',
    messageContent:
      'BUKA SLOT TITIP DANA HARI INI! Modal Rp 1 Juta dijamin profit Rp 1,3 Juta cair dalam 3 jam tanpa risiko rugi! Dipandu langsung oleh analis ternama. Sisa 2 slot lagi sebelum ditutup admin pukul 12.00!',
    questionPrompt: 'Bagaimana menyikapi tawaran investasi berimbal hasil pasti dalam hitungan jam?',
    options: [
      {
        id: 'opt-11a',
        text: 'Mencoba menitipkan Rp 1 juta karena banyak testimoni tangkapan layar transfer profit di dalam grup.',
        isSafe: false,
        feedbackExplanation:
          'Jebakan klasik! Tangkapan layar profit dan akun testimoni di grup telegram sangat mudah direkayasa oleh komplotan penipu.',
      },
      {
        id: 'opt-11b',
        text: 'Keluar dari grup dan tidak mentransfer apa pun karena imbal hasil besar tanpa risiko dalam hitungan jam tidak masuk akal dan ilegal.',
        isSafe: true,
        feedbackExplanation:
          'Sangat tepat! Prinsip dasar investasi sehat adalah 2L: Legal (berizin resmi OJK/Bappebti) dan Logis (imbal hasil wajar dan ada risiko).',
      },
      {
        id: 'opt-11c',
        text: 'Mengirimkan data akun rekening Anda ke admin grup untuk mengecek apakah nama Anda lolos verifikasi slot.',
        isSafe: false,
        feedbackExplanation:
          'Berisiko! Membagikan data pribadi dan finansial kepada admin grup ilegal hanya memicu penipuan lanjutan.',
      },
    ],
    learningTakeaway:
      'Investasi resmi tidak pernah menjanjikan untung pasti berlipat dalam beberapa jam tanpa risiko. Ingat 2L: Legal & Logis.',
    trapAnalysis: {
      tacticName: 'FOMO Slot Terbatas & Skema Ponzi',
      manipulationMechanism:
        'Menampilkan testimoni palsu beramai-ramai dan hitungan mundur slot admin agar korban terburu-buru mengirim uang sebelum mengecek legalitas OJK/Bappebti.',
      safetyLesson:
        'Tolak setiap skema titip dana berjanji profit pasti dan cepat; periksa selalu izin entitas di kanal resmi OJK.',
    },
  },
  {
    id: 12,
    channel: 'WhatsApp',
    scenarioContext: 'Simulasi Voice Note Tiruan Suara (AI Deepfake)',
    senderTitle: 'Nomor Luar Negeri (+44 77XX-XXX-218)',
    timestamp: 'Hari ini, 14:55 WIB',
    messageContent:
      'Halo Nak, ini Ayah pakai nomor roaming karena kartu utama hilang. Ayah kirim voice note singkat tadi kan mirip suara Ayah? Tolong cepat bacakan kode 6 digit yang baru masuk ke SMS kamu sekarang ya, buat aktifin akun rekening Ayah.',
    questionPrompt: 'Apa respons paling aman menghadapi voice note darurat yang meminta kode SMS?',
    options: [
      {
        id: 'opt-12a',
        text: 'Membacakan kode 6 digit SMS tersebut karena suaranya di voice note terdengar mirip suara Ayah Anda.',
        isSafe: false,
        feedbackExplanation:
          'Sangat berbahaya! Suara manusia kini bisa ditiru memakai AI dari rekaman media sosial, dan kode 6 digit tersebut adalah OTP pencurian akun.',
      },
      {
        id: 'opt-12b',
        text: 'Tidak pernah membagikan kode OTP apa pun, lalu hubungi langsung nomor Ayah yang asli atau keluarga lain untuk konfirmasi.',
        isSafe: true,
        feedbackExplanation:
          'Brilian! Kemiripan suara saja tidak lagi cukup; prinsip mutlaknya adalah kode OTP tidak boleh dibagikan ke siapa pun termasuk keluarga.',
      },
      {
        id: 'opt-12c',
        text: 'Mengirimkan tangkapan layar SMS kode 6 digit saja tanpa mengetiknya dalam chat.',
        isSafe: false,
        feedbackExplanation:
          'Tetap berbahaya! Mengirim screenshot SMS kode OTP sama saja menyerahkan kunci akses rekening atau akun Anda ke pelaku.',
      },
    ],
    learningTakeaway:
      'Suara di voice note dapat direkayasa AI (deepfake). Kode OTP bersifat mutlak rahasia dan tidak boleh dibagikan ke siapa pun.',
    trapAnalysis: {
      tacticName: 'Peniruan Suara (AI Voice Cloning) & Pencurian OTP',
      manipulationMechanism:
        'Mengkloning sampel suara singkat dari media sosial untuk menipu emosi anak/keluarga, lalu memancing korban membacakan kode OTP pengambilalihan akun.',
      safetyLesson:
        'Jangan pernah membacakan atau mengirim screenshot kode OTP 6 digit kepada siapa pun — bahkan jika suaranya mirip orang terdekat Anda.',
    },
  },
];
