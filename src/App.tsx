import { useEffect, useState } from "react";
import { RadarSimulation } from "./components/RadarSimulation";
import { RpgSimulation } from "./components/RpgSimulation";
import { ArrowBigLeft, ArrowBigRight, Expand, Shrink } from "lucide-react";
import TitleSlide from "./components/TItleSlide";
import Slide from "./components/Slide";
import { Arw, Matrix, Sym, Vector } from "./components/Matrix";

function App() {
  const [currentPage, setCurrentPage] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    handleFullscreenChange();

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const members = ["Hafidz Rizal Al-Fadlil", "Hilman Ardiansyah", "Rikky Salman"];
  const pages = [
    <TitleSlide
      title="implementasi aljabar linear dalam informatika"
      description={
        <>
          <h1>Konsep Vektor dalam mobil otonom dan kalkulasi multidimensi dalam video game menggunakan operasi matriks
          </h1>
          <p className="text-lg mt-20">oleh :</p>
          <h1 className="text-3xl text-pink-400 font-semibold font-mono my-4">
            [{" "}
            {members.map((m) => (
              <span className="text-white">
                <span className="text-orange-300">"{m}"</span>,{" "}
              </span>
            ))}{" "}
            ]
          </h1>
        </>
      }
    />,
    <TitleSlide
      invert
      title="Kata Pengantar"
      description="Di balik setiap tampilan visual, sistem navigasi otomatis, hingga kalkulasi pertarungan dalam game, komputer tidak memahami objek secara fisik, melainkan mengolahnya sebagai kumpulan angka dalam bentuk vektor dan matriks. Presentasi ini membahas bagaimana konsep dasar aljabar linear diterapkan secara nyata dalam logika pemrograman perangkat lunak"
    />,
    <TitleSlide
      number={"01"}
      title="konsep vektor dalam sistem deteksi tabrakan dan kemudi otomatis kendaraan otonom"
    />,
    <Slide
      title="konsep vektor dalam sistem deteksi tabrakan dan kemudi otomatis kendaraan otonom"
      content={
        <div>
          <p className="text-2xl">
            Dalam sistem navigasi kendaraan otonom, lingkungan sekitar dipetakan
            ke dalam sistem koordinat Kartesius{" "}
            <span className="font-serif italic">(x,y)</span>. Komputer
            merepresentasikan setiap objek menggunakan dua komponen utama
          </p>
          <ul className="p-4 my-4 list-disc list-inside">
            <li>
              Vektor Posisi <Arw chr="(P)" />: Titik koordinat kendaraan saat
              ini, misalnya <Arw chr="P" />
              <sub>
                <Sym chr="vehicle" />
              </sub>{" "}
              = <Vector values={["Xv", "Yv"]} /> dan <Arw chr="P" />
              <sub>
                <Sym chr="object" />
              </sub>{" "}
              = <Vector values={["Xo", "Yo"]} />.
            </li>
            <li>
              Vektor Arah Sensor <Arw chr="(P)" />: Vektor satuan (unit vector)
              yang menentukan arah pancaran radar atau LiDAR (misalnya{" "}
              <Arw chr="u" />
              <sub>
                <Sym chr="depan" />
              </sub>{" "}
              = <Vector values={["0", "-1"]} /> untuk lurus ke depan, serta
              vektor rotasi untuk sensor serong kiri dan kanan).
            </li>
          </ul>
          <p className="text-2xl">
            Untuk mendeteksi bahaya dan mengambil keputusan menghindar secara
            otomatis, sistem melakukan tiga operasi vektor pada setiap frame
          </p>
          <ul className="p-4 my-4 list-decimal list-inside">
            <li>
              Pengurangan Vektor (Vector Subtraction): Menghitung jarak relatif
              rintangan terhadap mobil pemain
              <div className="font-serif italic w-full text-center p-4">
                <Arw chr="D" /> = <Arw chr="P" />
                <sub>object</sub> - <Arw chr="P" />
                <sub>vehicle</sub>
              </div>
            </li>
            <li>
              Proyeksi Sinar / Dot Product: Memastikan rintangan berada di depan
              jalur sensor dan mengukur jarak lurusnya:
              <div className="font-serif italic w-full text-center p-4">
                Jarak Sensor (d) = <Arw chr="D" /> • <Arw chr="U" />
              </div>
            </li>
            <li>
              Pengambilan Keputusan (Auto-Evade): Ketika nilai <Sym chr="d" />{" "}
              pada sensor depan turun di bawah ambang batas aman, sistem
              membandingkan nilai <Sym chr="d" /> dari sensor kiri dan kanan,
              lalu menggeser vektor posisi mobil ke lajur dengan ruang bebas
              terbesar.
            </li>
          </ul>
        </div>
      }
    />,
    <Slide
      title="Contoh Implementasi di Dunia Nyata"
      content={
        <div>
          <p className="text-2xl">
            Teknologi yang baru saja disimulasikan dikenal di industri otomotif
            sebagai ADAS (Advanced Driver-Assistance Systems), khususnya
            gabungan fitur AEB (Automatic Emergency Braking) dan AES (Automatic
            Emergency Steering).
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6 list-none p-0">
            <li className="flex flex-col gap-3 rounded-xl bg-white/80 p-4">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Tesla_Model_3_Screen_Dec_2020.jpg/960px-Tesla_Model_3_Screen_Dec_2020.jpg"
                alt="Layar Tesla Model 3 yang menampilkan visualisasi Autopilot"
                className="h-48 w-full rounded-lg object-cover"
                loading="lazy"
              />
              <div>
                <h2 className="font-semibold text-xl mb-1">
                  Tesla (Autopilot &amp; Full Self-Driving)
                </h2>
                <p>
                  Menggunakan jaringan kamera 360 derajat (Tesla Vision) yang
                  mengubah tangkapan visual menjadi ruang vektor 3D untuk
                  memprediksi lintasan kendaraan di sekitar dan memindahkan
                  lajur secara otomatis saat jalur di depan terhalang.
                </p>
              </div>
            </li>
            <li className="flex flex-col gap-3 rounded-xl bg-white/80 p-4">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/9/96/2014_Subaru_Legacy_with_EyeSight_technology_001_cropped.png"
                alt="Unit kamera stereo Subaru EyeSight di dekat kaca depan"
                className="h-48 w-full rounded-lg object-cover"
                loading="lazy"
              />
              <div>
                <h2 className="font-semibold text-xl mb-1">
                  Subaru EyeSight &amp; Honda Sensing
                </h2>
                <p>
                  Memanfaatkan kamera stereo dan radar gelombang milimeter di
                  bagian depan mobil untuk memancarkan zona deteksi virtual.
                  Jika pengemudi tidak bereaksi saat jarak vektor menyempit
                  drastis, sistem melakukan pengereman darurat atau intervensi
                  kemudi ringan (Lane Keep Assist).
                </p>
              </div>
            </li>
            <li className="flex flex-col gap-3 rounded-xl bg-white/80 p-4 px-8">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/0/01/Waymo_Jaguar_I-Pace_-_Roof_Sensor_Closeup.jpg"
                alt="Sensor LiDAR dan kamera pada atap mobil otonom Waymo Jaguar I-Pace"
                className="h-48 w-full rounded-lg object-cover"
                loading="lazy"
              />
              <div>
                <h2 className="font-semibold text-xl mb-1">
                  Waymo (Taksi Otonom)
                </h2>
                <p>
                  Menggunakan sensor LiDAR yang menembakkan jutaan titik sinar
                  laser (raycasting) per detik ke segala arah untuk membangun
                  peta vektor lingkungan secara real-time dan menghindari
                  tabrakan tanpa pengemudi manusia.
                </p>
              </div>
            </li>
          </ul>
        </div>
      }
    />,
    <Slide
      title="Simulasi Radar Deteksi Tabrakan & Kemudi Otomatis"
      content={<RadarSimulation />}
    />,
    <TitleSlide
      number={"02"}
      title="Operasi Matriks dalam Kalkulasi Damage Game RPG"
    />,
    <Slide
      title="Operasi Matriks dalam Kalkulasi Damage Game RPG"
      content={
        <div className="space-y-8">
          <p className="text-xl md:text-2xl text-slate-700 leading-relaxed">
            Hampir seluruh mekanik inti dalam game RPG pada dasarnya menggunakan
            operasi matriks, beberapa di antaranya adalah:
          </p>
          <ol className="space-y-8 list-none p-0">
            <li className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm space-y-5">
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-slate-900">
                  1. Kalkulasi Stat Equipment
                </h2>
                <p className="text-base md:text-lg text-slate-600 leading-relaxed">
                  Setiap karakter dan item (seperti pedang atau armor) memiliki
                  sekumpulan atribut numerik yang dapat direpresentasikan
                  sebagai matriks kolom (vektor). Saat karakter mengenakan
                  equipment, sistem cukup melakukan{" "}
                  <span className="font-bold border-b border-sky-400 text-slate-800">
                    penjumlahan matriks
                  </span>{" "}
                  untuk menghitung total stat baru secara serentak untuk seluruh
                  atribut sekaligus (misalnya <em>Attack</em>,{" "}
                  <em>Attack Speed</em>, dan <em>Defense</em>).
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
                <div className="flex justify-center rounded-xl bg-slate-50 border border-slate-100 p-4">
                  <img
                    src="./sword.svg"
                    className="max-h-56 w-auto object-contain"
                    alt="Ilustrasi stat equipment pedang pada karakter RPG"
                  />
                </div>
                <div className="space-y-3 rounded-xl bg-slate-50 border border-slate-100 p-5">
                  <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Representasi Matriks
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-base">
                    <Sym chr="player" />
                    <Matrix values={[[255], [1.32], [450]]} />
                    <span className="font-bold text-slate-500">+</span>
                    <Sym chr="sword" />
                    <Matrix values={[[250], [-0.16], [-14]]} />
                    <span className="font-bold text-slate-500">=</span>
                    <Sym chr="equipped" />
                    <Matrix values={[[505], [1.16], [436]]} />
                  </div>
                </div>
              </div>
            </li>

            <li className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm space-y-5">
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-slate-900">
                  2. Efektivitas Tipe Serangan terhadap Tipe Pertahanan
                </h2>
                <p className="text-base md:text-lg text-slate-600 leading-relaxed">
                  Hubungan kelemahan dan keunggulan antarkelas atau elemen
                  (seperti sistem gunting-batu-kertas) disimpan dalam bentuk{" "}
                  <span className="font-bold border-b border-sky-400 text-slate-800">
                    matriks pengali (<em>damage multiplier matrix</em>)
                  </span>
                  . Setiap baris mewakili tipe pertahanan target dan setiap
                  kolom mewakili tipe serangan,nilai <code>2</code> berarti
                  sangat efektif, <code>1</code> netral, dan <code>0.5</code>{" "}
                  kurang efektif. Dengan memilih baris atau mengalikan vektor
                  status pertahanan target, game langsung memperoleh pengali
                  damage yang tepat.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-6 items-center rounded-xl bg-slate-50 border border-slate-100 p-4">
                <img
                  src="./attack_cycle.svg"
                  className="max-h-56 w-auto object-contain"
                  alt="Diagram siklus efektivitas tipe serangan"
                />
                <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                  atau
                </span>
                <img
                  src="./attack_table.svg"
                  className="max-h-56 w-auto object-contain"
                  alt="Tabel efektivitas tipe serangan terhadap tipe pertahanan"
                />
              </div>
              <div className="space-y-3 rounded-xl bg-slate-50 border border-slate-100 p-5">
                <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Representasi Matriks
                </p>
                <div className="flex flex-wrap items-center gap-4 text-base">
                  <div className="flex items-center gap-2">
                    <Sym chr="dmg_multiplier" />
                    <Matrix
                      values={[
                        [1, 2, 0.5],
                        [0.5, 1, 2],
                        [2, 0.5, 1],
                      ]}
                    />
                  </div>
                  <div className="max-w-xs border-s-2 border-slate-300 ps-3 text-sm md:text-base text-slate-600">
                    Misalnya, jika karakter memiliki atribut pertahanan{" "}
                    <b className="text-slate-900">swordsman</b> (kolom pertama),
                    maka pengali damage-nya menjadi:
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Matrix
                      values={[
                        [1, 0, 0],
                        [2, 0, 0],
                        [0.5, 0, 0],
                      ]}
                    />
                    <span className="text-sm font-medium text-slate-500">
                      atau
                    </span>
                    <Matrix values={[[1], [2], [0.5]]} />
                  </div>
                </div>
              </div>
            </li>
          </ol>
        </div>
      }
    />,
    <Slide title="Simulasi RPG Boss Raid" content={<RpgSimulation />} />,
    <Slide
      title="Kesimpulan"
      content={
        <>
          <ul className="list-disc list-inside text-3xl space-y-8 py-8">
            <li>
              Aljabar linear berfungsi sebagai bahasa utama komputer untuk
              memodelkan ruang, arah, dan perhitungan data multidimensi secara
              efisien.
            </li>
            <li>
              Operasi vektor memungkinkan sistem navigasi mengukur jarak,
              memprediksi lintasan, dan mengambil keputusan penghindaran
              tabrakan secara real-time.
            </li>
            <li>
              Operasi matriks menyederhanakan kalkulasi kompleks seperti sistem
              damage dan efek buff pada game RPG dalam satu kali proses
              komputasi tanpa percabangan kode yang rumit.
            </li>
          </ul>
        </>
      }
    />,
    <TitleSlide title="Terima Kasih" />
  ];

  return (
    <div className="min-h-dvh flex flex-col relative">
      <main className="flex-1 *:p-8 *:min-h-dvh">{pages[currentPage]}</main>
      <div className="fixed w-full bottom-0 pointer-events-none opacity-20 hover:opacity-100 transition-all duration-500">
        <div className="w-full flex max-w-7xl justify-center items-center p-4 gap-4 mx-auto *:pointer-events-auto">
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage < 1}
            className="bg-slate-800 disabled:bg-neutral-500 text-white hover:bg-slate-900 border border-slate-600 grid place-content-center rounded-xl p-4"
          >
            <ArrowBigLeft />
          </button>
          <button className="cursor-default bg-slate-800 text-white border border-slate-600 grid place-content-center rounded-xl p-4">
            {currentPage + 1} / {pages.length}
          </button>
          <button
            onClick={() => {
              if (document.fullscreenElement) {
                document.exitFullscreen();
              } else {
                document.documentElement.requestFullscreen();
              }
            }}
            className="bg-slate-800 disabled:bg-neutral-500 text-white hover:bg-slate-900 border border-slate-600 grid place-content-center rounded-xl p-4"
          >
            {isFullscreen ? <Shrink /> : <Expand />}
          </button>
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage >= pages.length - 1}
            className="bg-slate-800 disabled:bg-neutral-500 text-white hover:bg-slate-900 border border-slate-600 grid place-content-center rounded-xl p-4"
          >
            <ArrowBigRight />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
