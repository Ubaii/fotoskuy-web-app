"use client";

import { lazy, Suspense, useState } from "react";
import { Link } from "@/lib/navigation";
import {
  ArrowRight,
  Camera,
  ChevronDown,
  CircleDot,
  Download,
  Heart,
  ImagePlus,
  LayoutTemplate,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Timer,
  User,
  Users,
  Code2,
  Globe2,
  HeartHandshake,
  Video,
} from "lucide-react";
import HoloCard from "@/components/shared/HoloCard";
import LocalizedContent from "@/features/preferences/components/LocalizedContent";
const rerePhoto = "/assets/images/rere.jpeg";
const ubePhoto = "/assets/images/ube.jpeg";
const lanySixPhoto = "/assets/about/about-lany-6.jpeg";
const classicGuitarPhoto = "/assets/about/about-classic-guitar.jpeg";
const pinkFourPhoto = "/assets/about/about-pink-4.jpeg";
const classicThreePhoto = "/assets/about/about-classic-3.jpeg";
const lanyThreePhoto = "/assets/about/about-lany-3.jpeg";
const ticketSixPhoto = "/assets/about/about-ticket-6.jpeg";
const classicNovember20Photo = "/assets/about/klasik-20-11-2026.jpeg";
const classicNovember24Photo = "/assets/about/klasik-24-11-2026.jpeg";
const classicNovember25Photo = "/assets/about/klasik-25-11-2026.png";
const IMG_SOLO = rerePhoto;
const IMG_HERO = ubePhoto;

const FlexCarousel = lazy(() => import("@/components/shared/FlexCarousel"));

const photoStories = [
  {
    image: lanySixPhoto,
    alt: "Kolase enam foto dalam bingkai LANY dari Fotoskuy",
    frame: "LANY",
    caption: "Enam pose, satu cerita.",
    count: "06 FOTO",
  },
  {
    image: classicGuitarPhoto,
    alt: "Strip tiga foto klasik dengan gitar",
    frame: "KLASIK",
    caption: "Musik dan suasana yang tenang.",
    count: "03 FOTO",
  },
  {
    image: pinkFourPhoto,
    alt: "Kolase empat foto berwarna pink dari Fotoskuy",
    frame: "PINK MANIS",
    caption: "Warna cerah untuk momen ceria.",
    count: "04 FOTO",
  },
  {
    image: classicThreePhoto,
    alt: "Strip tiga foto klasik hasil Fotoskuy",
    frame: "KLASIK",
    caption: "Momen spontan, apa adanya.",
    count: "03 FOTO",
  },
  {
    image: lanyThreePhoto,
    alt: "Tiga foto dalam bingkai LANY",
    frame: "LANY",
    caption: "Tiga jepretan penuh gaya.",
    count: "03 FOTO",
  },
  {
    image: ticketSixPhoto,
    alt: "Kolase enam foto dengan bingkai bergaya tiket",
    frame: "TICKET STRIP",
    caption: "Kenangan kecil bergaya klasik.",
    count: "06 FOTO",
  },
  {
    image: classicNovember20Photo,
    alt: "Hasil foto klasik berbingkai Fotoskuy tanggal 20 November 2026",
    frame: "KLASIK",
    caption: "Satu sesi, banyak senyum.",
    count: "04 FOTO",
  },
  {
    image: classicNovember24Photo,
    alt: "Hasil foto klasik berbingkai Fotoskuy tanggal 24 November 2026",
    frame: "KLASIK",
    caption: "Momen bareng jadi kenangan.",
    count: "06 FOTO",
  },
  {
    image: classicNovember25Photo,
    alt: "Hasil foto klasik berbingkai Fotoskuy tanggal 25 November 2026",
    frame: "KLASIK",
    caption: "Pose favorit dalam satu strip.",
    count: "03 FOTO",
  },
];

const photoCarouselItems = photoStories.map((story) => ({
  src: story.image,
  alt: story.alt,
  title: story.frame,
  subtitle: `${story.caption} · ${story.count}`,
}));

const steps = [
  {
    icon: LayoutTemplate,
    title: "Tentukan jumlah fotonya",
    text: "Di menu Photobooth, pilih 1, 2, 3, 4, 6, atau 8 foto. Pilih jumlah yang pas buat sesi yang kamu mau.",
  },
  {
    icon: LayoutTemplate,
    title: "Lihat dengan bingkai",
    text: "Pilih Koleksi Harian atau Edisi Spesial. Beberapa bingkai spesial punya jumlah slot sendiri, jadi jumlah fotonya akan menyesuaikan.",
  },
  {
    icon: CircleDot,
    title: "Atur Live Photo",
    text: "Saat halaman kamera terbuka, izinkan akses kamera di browser. Ikon Live Photo ada di pojok pratinjau; aktifkan untuk merekam klip pendek di sekitar jepretan, atau matikan kalau cuma mau foto biasa.",
  },
  {
    icon: Timer,
    title: "Mulai jepret",
    text: "Tekan Jepret Foto sekali. Hitung mundur 3–2–1 akan muncul di setiap jepretan sampai jumlah fotomu terpenuhi. Nggak harus buru-buru—pose dulu, baru senyum.",
  },
  {
    icon: ImagePlus,
    title: "Pakai foto dari galeri juga",
    text: "Tekan Unggah Foto untuk memilih gambar dari perangkat. Foto galeri dan hasil kamera bisa dicampur dalam satu sesi.",
  },
  {
    icon: Sparkles,
    title: "Atur warna dan efek",
    text: "Filter dan efek bisa dicoba di kamera. Setelah masuk Preview, kamu juga bisa mengedit foto satu per satu dan mengatur intensitas filter.",
  },
  {
    icon: SlidersHorizontal,
    title: "Cek lagi tiap jepretan",
    text: "Di tab Foto Satuan, geser foto dengan tombol panah atau pilih thumbnail-nya. Kurang pas? Foto ulang atau hapus foto itu tanpa mengulang semuanya.",
  },
  {
    icon: Download,
    title: "Pilih bingkai dan simpan",
    text: "Buka Pilih Bingkai untuk mencoba bingkai Koleksi Harian di hasil akhir. GIF atau video unggahan tetap bergerak di pratinjau bingkai. Setelah itu, unduh foto, video, strip, GIF, atau semuanya dalam ZIP.",
  },
];

const audiences = [
  {
    icon: User,
    title: "Sesi sendiri",
    text: "Mau selfie sebentar, bikin foto profil baru, atau seru-seruan sendiri? Bisa banget, nggak perlu ditemenin.",
  },
  {
    icon: Heart,
    title: "Bareng pasangan",
    text: "Masuk bingkai berdua dan isi strip dengan pose-pose gemas yang nanti pengin dilihat lagi.",
  },
  {
    icon: Users,
    title: "Bareng teman",
    text: "Gantian pose, gonta-ganti efek, dan masukin foto dari galeri biar semua kebagian tampil di strip.",
  },
];

const values = [
  {
    title: "Gampang buat siapa aja",
    text: "Nggak perlu pasang aplikasi atau belajar dulu. Buka situsnya, pilih bingkai, dan semenit kemudian kamu udah bisa jepret.",
  },
  {
    title: "Bisa di HP dan laptop",
    text: "Tampilannya menyesuaikan layar, jadi kamu bisa bikin strip foto di mana aja.",
  },
  {
    title: "Estetik dari awal",
    text: "Warna lembut, bingkai yang simpel, dan efek yang bikin foto makin cakep tanpa berlebihan. Belum diedit pun hasilnya udah oke.",
  },
  {
    title: "Kamu yang pegang kendali",
    text: "Foto ulang satu atau semuanya, atur kekuatan efek, dan campur jepretan kamera dengan unggahan sampai hasilnya pas.",
  },
];

const faqs = [
  {
    q: "Perlu pasang aplikasi dulu nggak?",
    a: "Nggak perlu. Fotoskuy langsung jalan di browser. Kamu cuma perlu mengizinkan akses kamera saat diminta.",
  },
  {
    q: "Kameranya nggak mau nyala, gimana?",
    a: "Pastikan izin kamera di browser sudah aktif dan kamera nggak lagi dipakai aplikasi lain. Akses kamera juga butuh koneksi aman (HTTPS) atau localhost.",
  },
  {
    q: "Kalau pindah aplikasi sebentar, sesi fotonya hilang?",
    a: "Sesi tersimpan otomatis di browser dan perangkat yang sama selama 24 jam. Buka Fotoskuy lagi untuk melanjutkan; pilih Bikin Sesi Baru kalau mau mulai dari awal.",
  },
  {
    q: "Bisa pakai foto dari galeri?",
    a: "Bisa. Unggah foto, GIF, atau video lalu gabungkan dengan jepretan kamera dalam satu sesi. GIF dan video tetap bergerak di Preview serta pratinjau bingkai.",
  },
  {
    q: "Bisa foto ulang kalau hasilnya kurang suka?",
    a: "Bisa. Ulang satu foto aja atau jepret ulang semuanya dari awal.",
  },
  {
    q: "Apa itu fitur Foto Bergerak?",
    a: "Live Photo menyimpan foto plus klip singkat di sekitar momen jepret. Di Preview, tekan dan tahan fotonya atau tekan tombol Putar Live Photo. Ikonnya di kamera bisa dimatikan kapan saja; foto diam tetap tersimpan.",
  },
  {
    q: "GIF slideshow sama dengan Live Photo?",
    a: "Beda. Live Photo adalah satu jepretan dengan klip gerak. GIF slideshow menampilkan foto sesi satu per satu, lalu mengulang dari foto pertama. GIF bisa dibuat kalau sesimu punya minimal dua foto.",
  },
  {
    q: "Bisa ganti bingkai setelah foto diambil?",
    a: "Bisa. Di Preview, buka tab Pilih Bingkai lalu pilih salah satu dari Koleksi Harian. Edisi Spesial dipilih sebelum mulai sesi di halaman Photobooth.",
  },
  {
    q: "File apa saja yang bisa diunduh?",
    a: "Kamu bisa unduh foto satuan, video asli, strip berbingkai, atau ZIP. ZIP menyimpan foto, file video yang diunggah, klip Live Photo kalau ada, dan GIF slideshow jika fotonya dua atau lebih.",
  },
  {
    q: "Ini cuma buat pasangan?",
    a: "Nggak dong. Bisa dipakai sendiri, bareng pasangan, atau teman-teman. Bebas mau bikin momen sama siapa!",
  },
];

function About() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <LocalizedContent>
    <main className="about-page text-[#242424] overflow-hidden">

      {/* INTRO */}
      <section className="px-6 md:px-12 lg:px-20 pt-32 pb-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-16">

          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#B69B83] mb-4">
              TENTANG FOTOSKUY
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
              Fotobox virtual yang selalu siap di browser-mu.
            </h1>

            <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-[#242424]/60">
              Pengen bikin strip fotobox tapi lagi nggak sempat ke studio?
              Fotoskuy bisa dibuka langsung dari browser di HP atau laptop.
              Atur sesi, siapin pose, dan biarkan hitung mundurnya jalan.
            </p>

            <p className="mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-[#242424]/60">
              Jepret pakai kamera atau unggah foto dari galeri. Setelah itu,
              pilih hasil yang paling kamu suka dan simpan jadi strip foto.
              Nggak perlu pasang aplikasi—tinggal buka webnya.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/booth"
                className="inline-flex items-center gap-3 rounded-none border-2 border-black bg-[#242424] px-7 py-4 font-semibold text-white shadow-[4px_4px_0_#171717] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#B69B83]"
              >
                <Camera size={19} />
                Mulai Sesi Foto
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/features"
                className="inline-flex items-center rounded-none border-2 border-black bg-white/70 px-7 py-4 font-semibold shadow-[4px_4px_0_#171717] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
              >
                How to Use
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[520px] pb-10">
            <figure className="w-[62%] -rotate-3 border-2 border-black bg-white p-3 shadow-[5px_5px_0_#171717]">
              <div className="overflow-hidden border-2 border-black bg-white">
                <img
                  src={IMG_SOLO}
                  alt="Contoh strip foto dari sesi Fotoskuy"
                  className="w-full aspect-[3/4] object-cover"
                />
              </div>
              <figcaption className="mt-3 text-xs text-[#242424]/55">
                Pose sendiri juga tetap seru.
              </figcaption>
            </figure>

            <figure className="absolute right-0 bottom-0 w-[56%] rotate-3 border-2 border-black bg-white p-3 shadow-[5px_5px_0_#171717]">
              <div className="overflow-hidden border-2 border-black bg-white">
                <img
                  src="https://i.pinimg.com/736x/47/12/1e/47121e5d81bdbd90891cfbc7667160ef.jpg"
                  alt="Ilustrasi mesin fotobox"
                  className="w-full aspect-[3/4] bg-[#F7F0E5] object-contain p-4"
                />
              </div>
              <figcaption className="mt-3 flex items-center gap-1.5 text-xs text-[#242424]/55">
                Tapi lebih seru yaa tetap sama pasangan xixi
              </figcaption>
            </figure>
          </div>

        </div>
      </section>

      {/* STORY */}
      <section className="px-6 md:px-12 lg:px-20 py-24 bg-white/50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] items-center gap-16">

          <div className="mx-auto flex w-full max-w-[420px] justify-center">
            <HoloCard
              image={IMG_HERO}
              alt="Contoh hasil strip foto Fotoskuy"
              preset="bursts"
              foilColor="#e2e6ec"
              intensity={0}
              scale={1}
              edgeSparkle={0.8}
              frame={4}
              glare={0.5}
              tiltMax={14}
              hoverScale={1.04}
              radius={14}
              width={320}
              idle
              shadow
            />
          </div>

          <div>
  

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15]">
              Serunya fotobox, tanpa harus ke fotobox.
            </h2>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#242424]/60">
              Ada serunya sendiri pas lihat pose pertama beda jauh dari pose
              terakhir. Tapi studio fotobox nggak selalu dekat atau buka saat
              kamu lagi pengin foto.
            </p>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#242424]/60">
              Jadi, saya bikin cara yang lebih santai buat bikin strip foto.
              Kamu bisa pakai kamera, masukin foto dari galeri, coba filter,
              terus ulang jepretan yang belum pas. Nggak ada tekanan harus
              langsung sempurna.
            </p>
          </div>

        </div>
      </section>

      {/* PHOTO STORIES */}
      <section className="bg-white/50 px-6 py-20 md:px-12 lg:px-20 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="mb-4 text-xs font-semibold tracking-[0.2em] text-[#B69B83]">
                CERITA DI DALAM BINGKAI
              </p>
              <h2 className="text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl">
                Satu sesi, banyak cara menyimpan momen.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#242424]/60 sm:text-base">
                Dari strip klasik sampai bingkai penuh warna, semuanya berawal
                dari pose spontan dan cerita yang berbeda.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#B69B83]/25 bg-[#F7F0E5] px-4 py-2 text-[10px] font-bold tracking-[0.16em] text-[#8E735C]">
              <ImagePlus size={14} />
              09 MOMEN FOTOSKUY
            </span>
          </div>

          <div className="
  relative
  h-[420px] sm:h-[480px] lg:h-[560px]
  overflow-hidden
  border-2 border-black
  rounded-none
  bg-[#F7F0E5]
  p-2 sm:px-5 sm:py-4
  shadow-[4px_4px_0px_#000]
  sm:shadow-[6px_6px_0px_#000]
">
            <Suspense fallback={<div className="h-full w-full" aria-hidden="true" />}>
              <FlexCarousel
                items={photoCarouselItems}
                preset="liquid"
                intro="rise"
                cardHeight={0.5}
                gap={12}
                squeeze={0.2}
                focusOnClick
                captions
                fit="natural"
                radius={0}
                lensWidth={0.74}
                lensHeight={1.18}
                tilt={62}
                roundness={1}
                bend={0.34}
                reach={0.38}
                curl="twist"
                dispersion={0.45}
                liquid={0}
                followCursor={false}
                autoplay={false}
                interval={4}
                captureWheel
              />
            </Suspense>
          </div>
          <p className="mt-4 text-center text-xs text-[#242424]/50">
            Geser untuk melihat semua cerita · Klik foto untuk memperbesar
          </p>
        </div>
      </section>

      {/* CREATOR SECTION */}
      <section className="px-6 md:px-12 lg:px-20 py-24">
        <div className="max-w-6xl mx-auto">

          <div className="about-panel relative overflow-hidden border-2 border-black bg-[#F5F0E8] p-8 shadow-[6px_6px_0_#171717] sm:p-12 lg:p-16">

            <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full border border-[#B69B83]/20" />
            <div className="absolute -right-8 -top-8 w-48 h-48 rounded-full border border-[#B69B83]/20" />

            <div className="relative grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-12 items-center">

              <div>
                <div className="mb-7 flex h-16 w-16 items-center justify-center border-2 border-black bg-white shadow-[3px_3px_0_#171717]">
                  <Code2 size={30} className="text-[#B69B83]" />
                </div>

                <p className="text-xs font-semibold tracking-[0.2em] text-[#B69B83] mb-4">
                  THE PERSON BEHIND FOTOSKUY
                </p>

                <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
                  Dibuat dengan ide, kreativitas, dan sedikit rasa penasaran.
                </h2>

                <div className="mt-7 inline-flex items-center gap-3 border-2 border-black bg-white px-5 py-3 shadow-[3px_3px_0_#171717]">
                  <div className="flex h-9 w-9 items-center justify-center border border-black bg-[#F5F0E8]">
                    <User size={18} className="text-[#B69B83]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Satria Ubaidah</p>
                    <p className="text-xs text-[#242424]/50">Also known as Ubai</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#B69B83] mb-4">
                  A LITTLE STORY
                </p>

                <h3 className="text-2xl sm:text-3xl font-bold leading-snug">
                  Halo, aku Ubai. Saya senang bisa berbagi karya ini ke kalian!
                </h3>

                <p className="mt-6 text-sm sm:text-base leading-relaxed text-[#242424]/65">
                  Fotoskuy merupakan sebuah proyek web yang aku buat dari
                  ketertarikanku terhadap dunia teknologi, desain, dan
                  pengembangan website. Aku ingin menciptakan sesuatu yang
                  bukan hanya menarik secara visual, tetapi juga ya benar-benar
                  bisa digunakan dan memberikan pengalaman menyenangkan.
                </p>

                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#242424]/65">
                  Ide membuat Fotoskuy berawal dari keinginan untuk menghadirkan
                  pengalaman photobooth yang lebih praktis dan mudah diakses.
                  Terkadang kita ingin mengabadikan momen bersama orang
                  tersayang, teman, atau bahkan diri sendiri, tetapi tidak
                  selalu punya waktu untuk datang ke studio photobooth.
                </p>

                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#242424]/65">
                  Karena itu, aku mengembangkan Fotoskuy agar siapa pun bisa
                  membuat foto bergaya photobooth langsung melalui browser.
                  Mulai dari mengambil foto, mencoba berbagai filter,
                  menggunakan efek kreatif, memilih bingkai, hingga
                  menyimpan hasilnya.
                </p>

                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#242424]/65">
                  Bagiku, Fotoskuy bukan sekadar website untuk mengambil foto.
                  Aku ingin menghadirkan ruang kecil untuk menyimpan cerita,
                  tawa, dan kenangan dalam bentuk yang sederhana.
                </p>

                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#242424]/65">
                  Fotoskuy juga akan terus berkembang. Aku berencana menghadirkan
                  berbagai pembaruan secara berkala, mulai dari koleksi frame atau
                  bingkai baru, filter dan efek yang lebih beragam, hingga fitur-fitur
                  menarik lainnya. Jadi, pengalaman menggunakan Fotoskuy akan selalu
                  punya sesuatu yang baru untuk dicoba. Ini bukan akhir dari
                  pengembangan Fotoskuy, justru menjadi awal dari perjalanan untuk
                  membuatnya semakin baik.
                </p>

                <div className="mt-8 border-t-2 border-black pt-6">
                  <p className="text-sm italic text-[#242424]/60">
                    "Yaaa karna disetiap momen itu pasti punya cerita, dan setiap cerita ituu
                    pantas untuk diabadikan."
                  </p>

                  <p className="mt-4 font-bold text-sm">
                    — Ubai
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* LDR MODE - COMING SOON */}
      <section className="px-6 md:px-12 lg:px-20 py-24 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-14 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#B69B83]/30 bg-[#F5F0E8] px-4 py-2 text-xs font-semibold tracking-wide text-[#8E735C]">
                <Sparkles size={14} />
                COMING SOON
              </div>

              <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-[#B69B83]">
                A NEW WAY TO KEEP MEMORIES
              </p>

              <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12]">
                LDR sama pasangan? Tapi tetap pengen punya kenangan bareng? Nggak masalah.
              </h2>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#242424]/65">
                Kenalin, rencana fitur <strong>LDR Mode</strong> dari Fotoskuy!
                Fitur ini dirancang untuk kamu dan pasangan yang sedang berada
                di tempat berbeda, tetapi tetap ingin punya kenangan photobooth
                bersama.
              </p>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#242424]/65">
                Nantinya, kamu bisa membuat room online dan mengundang pasangan
                untuk bergabung. Kalian dapat mengambil foto dari lokasi
                masing-masing, lalu menggabungkan hasilnya ke dalam satu bingkai
                digital. Setelah itu, foto bisa dipercantik dengan pilihan
                filter dan frame, kemudian disimpan sebagai kenangan bersama.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-[#242424]/70 shadow-sm">
                  <Globe2 size={16} className="text-[#B69B83]" /> Room online
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-[#242424]/70 shadow-sm">
                  <HeartHandshake size={16} className="text-[#B69B83]" /> Foto berdua dari jauh
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-[#242424]/70 shadow-sm">
                  <Download size={16} className="text-[#B69B83]" /> Simpan kenangan
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[520px]">
              <div className="absolute -inset-5 rounded-[36px] bg-[#F5F0E8] rotate-3" />
              <div className="about-panel relative border-2 border-black bg-white p-6 shadow-[6px_6px_0_#171717] sm:p-8">
                <div className="flex items-center justify-between gap-3 border-b-2 border-black pb-5">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#B69B83]">FOTOSKUY</p>
                    <h3 className="mt-1 text-xl font-bold">LDR Photo Room</h3>
                  </div>
                  <span className="rounded-full bg-[#F5F0E8] px-3 py-1.5 text-[10px] font-bold tracking-wide text-[#8E735C]">PREVIEW</span>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="bg-[#F7F1EA] p-3 text-center">
                    <div className="flex aspect-[4/5] items-center justify-center border-2 border-dashed border-black bg-white">
                      <div className="text-center">
                        <User size={30} className="mx-auto text-[#B69B83]" />
                        <p className="mt-2 text-xs font-semibold">You</p>
                        <p className="text-[10px] text-[#242424]/45">Your location</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-[#F7F1EA] p-3 text-center">
                    <div className="flex aspect-[4/5] items-center justify-center border-2 border-dashed border-black bg-white">
                      <div className="text-center">
                        <Heart size={30} className="mx-auto text-[#B69B83]" />
                        <p className="mt-2 text-xs font-semibold">Partner</p>
                        <p className="text-[10px] text-[#242424]/45">Another location</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-center gap-2 border-2 border-black bg-[#F5F0E8] px-4 py-3 text-xs font-semibold text-[#8E735C]">
                  <Video size={16} />
                  Two places, one shared memory
                </div>
                <p className="mt-4 text-center text-[11px] leading-relaxed text-[#242424]/45">
                  Ilustrasi konsep fitur — belum tersedia untuk digunakan.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
            <article             className="about-card border-2 border-black bg-white p-6 shadow-[4px_4px_0_#171717]">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F0E8] text-[#B69B83]">
                <Globe2 size={20} />
              </div>
              <h3 className="mt-5 font-bold">1. Buat room bersama</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#242424]/60">
                Buat room dan bagikan undangan agar pasangan bisa bergabung dari perangkat serta lokasi masing-masing.
              </p>
            </article>

            <article             className="about-card border-2 border-black bg-white p-6 shadow-[4px_4px_0_#171717]">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F0E8] text-[#B69B83]">
                <Camera size={20} />
              </div>
              <h3 className="mt-5 font-bold">2. Ambil foto masing-masing</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#242424]/60">
                Kalian bisa mengambil foto dari tempat yang berbeda untuk nantinya disatukan dalam satu komposisi photobooth.
              </p>
            </article>

            <article             className="about-card border-2 border-black bg-white p-6 shadow-[4px_4px_0_#171717]">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F0E8] text-[#B69B83]">
                <Heart size={20} />
              </div>
              <h3 className="mt-5 font-bold">3. Simpan kenangan berdua</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#242424]/60">
                Gabungkan foto, pilih frame dan filter favorit, lalu simpan hasilnya sebagai kenangan digital kalian.
              </p>
            </article>
          </div>

          <p className="mt-8 text-center text-xs leading-relaxed text-[#242424]/45">
            LDR Mode masih dalam tahap perencanaan dan pengembangan. Detail fitur dapat berubah seiring proses pengembangan Fotoskuy.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-6 md:px-12 lg:px-20 py-24">
        <div className="max-w-7xl mx-auto">

          <div className="max-w-2xl mb-14">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#B69B83] mb-4">
              CARA PAKAINYA
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15]">
              Dari pilih bingkai sampai file tersimpan.
            </h2>
          </div>

          <ol className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li
                key={title}
                className="about-card border-2 border-black bg-white/70 p-6 shadow-[4px_4px_0_#171717]"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-full bg-[#F5F0E8] flex items-center justify-center">
                    <Icon size={20} className="text-[#B69B83]" />
                  </div>
                  <span className="text-sm font-bold text-[#B69B83]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="mt-5 text-base font-bold">{title}</h3>

                <p className="mt-2 text-sm leading-relaxed text-[#242424]/60">
                  {text}
                </p>
              </li>
            ))}
          </ol>

        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section className="px-6 md:px-12 lg:px-20 py-24 bg-white/50">
        <div className="max-w-7xl mx-auto">

          <div className="max-w-2xl mb-14">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#B69B83] mb-4">
              BUAT SIAPA AJA
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15]">
              Sendiri bisa, bareng-bareng lebih seru.
            </h2>

            <p className="mt-5 text-base leading-relaxed text-[#242424]/60">
              Mau foto sendiri, sama pasangan, atau rame-rame, tinggal atur
              jumlah fotonya dan mulai sesi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {audiences.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="about-card border-2 border-black bg-[#F5F0E8] p-7 shadow-[4px_4px_0_#171717]"
              >
                <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center">
                  <Icon size={20} className="text-[#B69B83]" />
                </div>

                <h3 className="mt-5 text-lg font-bold">{title}</h3>

                <p className="mt-2 text-sm leading-relaxed text-[#242424]/60">
                  {text}
                </p>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* WHAT WE CARE ABOUT */}
      <section className="px-6 md:px-12 lg:px-20 py-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-14">

          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#B69B83] mb-4">
              YANG PENTING BUAT KAMI
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15]">
              Gampang dipakai, enak dilihat.
            </h2>

            <div className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-sm">
              <Smartphone size={20} className="text-[#B69B83]" />
              <span className="text-sm text-[#242424]/65">
                Bisa dipakai di HP maupun laptop.
              </span>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-9">
            {values.map(({ title, text }) => (
              <div key={title} className="border-t-2 border-black pt-5">
                <dt className="text-base font-bold">{title}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-[#242424]/60">
                  {text}
                </dd>
              </div>
            ))}
          </dl>

        </div>
      </section>

      {/* FAQ */}
      <section className="px-6 md:px-12 lg:px-20 py-24 bg-white/50">
        <div className="max-w-3xl mx-auto">

          <div className="mb-12 text-center">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#B69B83] mb-4">
              TANYA JAWAB
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15]">
              Mungkin ini yang mau kamu tanyain.
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map(({ q, a }, index) => {
              const isOpen = openFaq === index;

              return (
                <div
                  key={q}
                  className="about-faq border-2 border-black bg-white/80 shadow-[3px_3px_0_#171717]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="text-sm sm:text-base font-semibold">
                      {q}
                    </span>

                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-[#B69B83] transition-transform duration-300 ${isOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  {isOpen && (
                    <p className="px-6 pb-5 text-sm leading-relaxed text-[#242424]/60">
                      {a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* CTA */}
      <section className="px-6 md:px-12 lg:px-20 py-24">
        <div className="about-panel mx-auto max-w-4xl border-2 border-black bg-[#d82525] px-8 py-14 text-center text-white shadow-[6px_6px_0_#171717]">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15]">
            Siap bikin strip foto pertamamu?
          </h2>

          <p className="mx-auto mt-4 max-w-md text-sm sm:text-base leading-relaxed text-white/60">
            Ajak pasangan, teman-teman, atau foto sendiri aja. Yuk, mulai!
          </p>

          <Link
            to="/booth"
            className="mt-8 inline-flex items-center gap-3 border-2 border-black bg-[#dfdfdf] px-7 py-4 font-semibold text-[#242424] shadow-[4px_4px_0_#171717] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
          >
            <Camera size={19} />
            Mulai Sesi Foto
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    </main>
    </LocalizedContent>
  );
}

export default About;
