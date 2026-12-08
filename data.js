// Data kategori dan item untuk "Ragam Budaya Nusantara"
// Disimpan sebagai variabel global agar bisa dibuka langsung lewat file:// tanpa server.

window.PRODI_LIST = [
  'Bioteknologi',
  'Bioproses',
  'Manajemen Rekayasa',
  'Teknik Metalurgi',
  'Teknologi Rekayasa Perangkat Lunak',
  'Teknologi Informasi',
  'Teknologi Komputer',
  'Sistem Informasi',
  'Teknik Elektro',
  'Informatika'
];

window.ANGKATAN_LIST = ['2023', '2024', '2025', '2026'];

window.GAME_CATEGORIES = [
  {
    id: 'permainan-tradisional',
    name: 'Permainan Tradisional',
    icon: '🎯',
    accent: '#FFDE59',
    cheer: 'Kamu dapet Permainan Tradisional! Siap nostalgia serunya mainan Nusantara?',
    items: [
      {
        id: 'congklak',
        name: 'Congklak',
        origin: 'Berbagai daerah di Indonesia',
        image: 'assets/images/permainan-tradisional/congklak.jpg'
      },
      {
        id: 'gasing',
        name: 'Gasing',
        origin: 'Berbagai daerah (kuat di budaya Melayu)',
        image: 'assets/images/permainan-tradisional/gasing.jpg'
      },
      {
        id: 'engklek',
        name: 'Engklek',
        origin: 'Berbagai daerah di Indonesia',
        image: 'assets/images/permainan-tradisional/engklek.jpg'
      },
      {
        id: 'kelereng',
        name: 'Kelereng',
        origin: 'Berbagai daerah di Indonesia',
        image: 'assets/images/permainan-tradisional/kelereng.jpg'
      },
      {
        id: 'gobak-sodor',
        name: 'Gobak Sodor',
        origin: 'Berbagai daerah di Indonesia',
        image: 'assets/images/permainan-tradisional/gobak-sodor.jpg'
      },
      {
        id: 'bakiak',
        name: 'Bakiak',
        origin: 'Berbagai daerah di Indonesia',
        image: 'assets/images/permainan-tradisional/bakiak.jpg'
      },
      {
        id: 'egrang',
        name: 'Egrang',
        origin: 'Berbagai daerah di Indonesia',
        image: 'assets/images/permainan-tradisional/egrang.jpg'
      },
      {
        id: 'bola-bekel',
        name: 'Bola Bekel',
        origin: 'Berbagai daerah di Indonesia',
        image: 'assets/images/permainan-tradisional/bola-bekel.jpg'
      }
    ]
  },
  {
    id: 'pakaian-adat',
    name: 'Pakaian Adat',
    icon: '👘',
    accent: '#D8B4FE',
    cheer: 'Kamu dapet Pakaian Adat! Saatnya jadi fashion stylist kebanggaan Nusantara!',
    items: [
      {
        id: 'ulee-balang',
        name: 'Ulee Balang',
        origin: 'Aceh',
        image: 'assets/images/pakaian-adat/ulee-balang.jpg'
      },
      {
        id: 'ulos',
        name: 'Ulos',
        origin: 'Sumatra Utara (Batak)',
        image: 'assets/images/pakaian-adat/ulos.jpg'
      },
      {
        id: 'bundo-kanduang',
        name: 'Bundo Kanduang',
        origin: 'Sumatra Barat (Minang)',
        image: 'assets/images/pakaian-adat/bundo-kanduang.jpg'
      },
      {
        id: 'abang-none',
        name: 'Abang None',
        origin: 'DKI Jakarta (Betawi)',
        image: 'assets/images/pakaian-adat/abang-none.jpg'
      },
      {
        id: 'kebaya-jawa',
        name: 'Kebaya Jawa',
        origin: 'Jawa Tengah / Yogyakarta',
        image: 'assets/images/pakaian-adat/kebaya-jawa.jpg'
      },
      {
        id: 'payas-agung',
        name: 'Payas Agung',
        origin: 'Bali',
        image: 'assets/images/pakaian-adat/payas-agung.jpg'
      },
      {
        id: 'baju-bodo',
        name: 'Baju Bodo',
        origin: 'Sulawesi Selatan (Bugis)',
        image: 'assets/images/pakaian-adat/baju-bodo.jpg'
      },
      {
        id: 'pakaian-adat-papua',
        name: 'Pakaian adat Papua',
        origin: 'Papua',
        image: 'assets/images/pakaian-adat/pakaian-adat-papua.jpg'
      }
    ]
  },
  {
    id: 'rumah-adat',
    name: 'Rumah Adat',
    icon: '🏛️',
    accent: '#86EFAC',
    cheer: 'Kamu dapet Rumah Adat! Siap jadi arsitek budaya dari Sabang sampai Merauke?',
    items: [
      {
        id: 'krong-bade',
        name: 'Krong Bade',
        origin: 'Aceh',
        image: 'assets/images/rumah-adat/krong-bade.jpg'
      },
      {
        id: 'rumah-bolon',
        name: 'Rumah Bolon',
        origin: 'Sumatra Utara',
        image: 'assets/images/rumah-adat/rumah-bolon.jpg'
      },
      {
        id: 'rumah-gadang',
        name: 'Rumah Gadang',
        origin: 'Sumatra Barat',
        image: 'assets/images/rumah-adat/rumah-gadang.jpg'
      },
      {
        id: 'rumah-kebaya',
        name: 'Rumah Kebaya',
        origin: 'DKI Jakarta',
        image: 'assets/images/rumah-adat/rumah-kebaya.jpg'
      },
      {
        id: 'joglo',
        name: 'Joglo',
        origin: 'Jawa Tengah / Yogyakarta',
        image: 'assets/images/rumah-adat/joglo.jpg'
      },
      {
        id: 'tongkonan',
        name: 'Tongkonan',
        origin: 'Sulawesi Selatan (Toraja)',
        image: 'assets/images/rumah-adat/tongkonan.jpg'
      },
      {
        id: 'lamin',
        name: 'Lamin',
        origin: 'Kalimantan Timur',
        image: 'assets/images/rumah-adat/lamin.jpg'
      },
      {
        id: 'honai',
        name: 'Honai',
        origin: 'Papua',
        image: 'assets/images/rumah-adat/honai.jpg'
      }
    ]
  },
  {
    id: 'tarian-daerah',
    name: 'Tarian Daerah',
    icon: '💃',
    accent: '#FDBA74',
    cheer: 'Kamu dapet Tarian Daerah! Yuk kenali gerak indah kekayaan Nusantara!',
    items: [
      {
        id: 'saman',
        name: 'Saman',
        origin: 'Aceh',
        image: 'assets/images/tarian-daerah/saman.jpg'
      },
      {
        id: 'tor-tor',
        name: 'Tor-Tor',
        origin: 'Sumatra Utara',
        image: 'assets/images/tarian-daerah/tor-tor.jpg'
      },
      {
        id: 'piring',
        name: 'Piring',
        origin: 'Sumatra Barat',
        image: 'assets/images/tarian-daerah/piring.jpg'
      },
      {
        id: 'jaipong',
        name: 'Jaipong',
        origin: 'Jawa Barat',
        image: 'assets/images/tarian-daerah/jaipong.jpg'
      },
      {
        id: 'reog-ponorogo',
        name: 'Reog Ponorogo',
        origin: 'Jawa Timur',
        image: 'assets/images/tarian-daerah/reog-ponorogo.jpg'
      },
      {
        id: 'pendet',
        name: 'Pendet',
        origin: 'Bali',
        image: 'assets/images/tarian-daerah/pendet.jpg'
      },
      {
        id: 'cakalele',
        name: 'Cakalele',
        origin: 'Maluku',
        image: 'assets/images/tarian-daerah/cakalele.jpg'
      },
      {
        id: 'yospan',
        name: 'Yospan',
        origin: 'Papua',
        image: 'assets/images/tarian-daerah/yospan.jpg'
      }
    ]
  },
  {
    id: 'alat-musik-tradisional',
    name: 'Alat Musik Tradisional',
    icon: '🎵',
    accent: '#7DD3FC',
    cheer: 'Kamu dapet Alat Musik Tradisional! Siap jadi musisi keren tanah air?',
    items: [
      {
        id: 'saluang',
        name: 'Saluang',
        origin: 'Sumatra Barat',
        image: 'assets/images/alat-musik-tradisional/saluang.jpg'
      },
      {
        id: 'angklung',
        name: 'Angklung',
        origin: 'Jawa Barat',
        image: 'assets/images/alat-musik-tradisional/angklung.jpg'
      },
      {
        id: 'gamelan',
        name: 'Gamelan',
        origin: 'Jawa / Bali',
        image: 'assets/images/alat-musik-tradisional/gamelan.jpg'
      },
      {
        id: 'kecapi',
        name: 'Kecapi',
        origin: 'Sulawesi Selatan / Jawa Barat',
        image: 'assets/images/alat-musik-tradisional/kecapi.jpg'
      },
      {
        id: 'sampe',
        name: 'Sampe',
        origin: 'Kalimantan',
        image: 'assets/images/alat-musik-tradisional/sampe.jpg'
      },
      {
        id: 'kolintang',
        name: 'Kolintang',
        origin: 'Sulawesi Utara',
        image: 'assets/images/alat-musik-tradisional/kolintang.jpg'
      },
      {
        id: 'sasando',
        name: 'Sasando',
        origin: 'Nusa Tenggara Timur (NTT)',
        image: 'assets/images/alat-musik-tradisional/sasando.jpg'
      },
      {
        id: 'tifa',
        name: 'Tifa',
        origin: 'Papua / Maluku',
        image: 'assets/images/alat-musik-tradisional/tifa.jpg'
      }
    ]
  },
  {
    id: 'makanan-khas-daerah',
    name: 'Makanan Khas Daerah',
    icon: '🍲',
    accent: '#FDE047',
    cheer: 'Kamu dapet Makanan Khas Daerah! Awas ikutan laper pas nebak kulinernya ya!',
    items: [
      {
        id: 'rendang',
        name: 'Rendang',
        origin: 'Sumatra Barat',
        image: 'assets/images/makanan-khas-daerah/rendang.jpg'
      },
      {
        id: 'pempek',
        name: 'Pempek',
        origin: 'Sumatra Selatan',
        image: 'assets/images/makanan-khas-daerah/pempek.jpg'
      },
      {
        id: 'soto-betawi',
        name: 'Soto Betawi',
        origin: 'DKI Jakarta',
        image: 'assets/images/makanan-khas-daerah/soto-betawi.jpg'
      },
      {
        id: 'gudeg',
        name: 'Gudeg',
        origin: 'Yogyakarta',
        image: 'assets/images/makanan-khas-daerah/gudeg.jpg'
      },
      {
        id: 'rawon',
        name: 'Rawon',
        origin: 'Jawa Timur',
        image: 'assets/images/makanan-khas-daerah/rawon.jpg'
      },
      {
        id: 'ayam-betutu',
        name: 'Ayam Betutu',
        origin: 'Bali',
        image: 'assets/images/makanan-khas-daerah/ayam-betutu.jpg'
      },
      {
        id: 'coto-makassar',
        name: 'Coto Makassar',
        origin: 'Sulawesi Selatan',
        image: 'assets/images/makanan-khas-daerah/coto-makassar.jpg'
      },
      {
        id: 'papeda',
        name: 'Papeda',
        origin: 'Papua / Maluku',
        image: 'assets/images/makanan-khas-daerah/papeda.jpg'
      }
    ]
  }
];
