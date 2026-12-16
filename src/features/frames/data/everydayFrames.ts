export type Frame = {
  id: string;
  name: string;
  description: string;
  background: string;
  accent: string;
  textColor: string;
  image?: string;
  photoCount?: number;
  photoSlots?: {
    x: number;
    y: number;
    width: number;
    height: number;
  }[];
};

export type ClassicColorPreset = {
  id: string;
  name: string;
  background: string;
  accent: string;
  textColor: string;
};

export const everydayFrames: Frame[] = [
  {
    id: "classic",
    name: "Klasik",
    description: "Simpel dan nggak lekang waktu",
    background: "#FFFFFF",
    accent: "#D8C8B8",
    textColor: "#242424",
  },
];

export const classicColorPresets: ClassicColorPreset[] = [
  {
    id: "classic",
    name: "Klasik",
    background: "#FFFFFF",
    accent: "#D8C8B8",
    textColor: "#242424",
  },
  {
    id: "pink",
    name: "Pink Manis",
    background: "#FCE4EC",
    accent: "#EC78A4",
    textColor: "#7E3451",
  },
  {
    id: "mono",
    name: "Monokrom",
    background: "#242424",
    accent: "#FFFFFF",
    textColor: "#FFFFFF",
  },
  {
    id: "lavender",
    name: "Ungu Lavender",
    background: "#E9E1F5",
    accent: "#B7A1D5",
    textColor: "#493A60",
  },
  {
    id: "film",
    name: "Film Jadul",
    background: "#E9D9C5",
    accent: "#B69B83",
    textColor: "#594535",
  },
  {
    id: "sage",
    name: "Hijau Sage",
    background: "#DCE8DC",
    accent: "#78947A",
    textColor: "#354B38",
  },
  {
    id: "butter",
    name: "Krim Mentega",
    background: "#FFF0C9",
    accent: "#E6BC69",
    textColor: "#70562C",
  },
  {
    id: "sky",
    name: "Biru Pastel",
    background: "#DCEBFA",
    accent: "#80B4E8",
    textColor: "#345575",
  },
  {
    id: "peach",
    name: "Persik",
    background: "#FFE2D2",
    accent: "#EFA889",
    textColor: "#794B3A",
  },
  {
    id: "rose",
    name: "Mawar Kalem",
    background: "#EBD5D9",
    accent: "#C58C9A",
    textColor: "#704651",
  },
  {
    id: "coral",
    name: "Coral",
    background: "#FFE0D2",
    accent: "#E98868",
    textColor: "#6B3B2D",
  },
  {
    id: "orange",
    name: "Jingga",
    background: "#FCE6CE",
    accent: "#E9A24A",
    textColor: "#704517",
  },
  {
    id: "lemon",
    name: "Kuning Ceria",
    background: "#FFF7C2",
    accent: "#E4C44B",
    textColor: "#66561B",
  },
  {
    id: "mint",
    name: "Mint",
    background: "#D9F0E2",
    accent: "#73B58B",
    textColor: "#2E563C",
  },
  {
    id: "seafoam",
    name: "Seafoam",
    background: "#D8EFEA",
    accent: "#69AFA2",
    textColor: "#244C46",
  },
  {
    id: "turquoise",
    name: "Toska",
    background: "#D7F3F4",
    accent: "#5DB8C2",
    textColor: "#205057",
  },
  {
    id: "ocean",
    name: "Biru Laut",
    background: "#DCE6FA",
    accent: "#7F9CE0",
    textColor: "#344779",
  },
  {
    id: "navy",
    name: "Navy",
    background: "#26344D",
    accent: "#AFC0DD",
    textColor: "#FFFFFF",
  },
  {
    id: "lilac",
    name: "Lilac",
    background: "#F0E3F8",
    accent: "#C097D8",
    textColor: "#53375F",
  },
  {
    id: "violet",
    name: "Ungu",
    background: "#E5DCFA",
    accent: "#927AC5",
    textColor: "#473C6C",
  },
  {
    id: "berry",
    name: "Merah Berry",
    background: "#F8DBE1",
    accent: "#C65D72",
    textColor: "#63303A",
  },
  {
    id: "cocoa",
    name: "Cokelat",
    background: "#E3D0B8",
    accent: "#9A7652",
    textColor: "#4B3927",
  },
  {
    id: "silver",
    name: "Abu Perak",
    background: "#ECEEF1",
    accent: "#8A98A9",
    textColor: "#384451",
  },
  {
    id: "slate",
    name: "Abu Slate",
    background: "#DCE1E6",
    accent: "#778493",
    textColor: "#34404B",
  },
];
