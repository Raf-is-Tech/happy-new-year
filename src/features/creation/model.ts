/** Préparation locale : le fichier original n’est ni un logo publié ni une référence signée. */
export type GreetingDraft = { name: string; logo?: File };

export type LocalLogoPreview = {
  file: File;
  src: string;
  width: number;
  height: number;
  release: () => void;
};

export type LogoSelection =
  | { status: "empty" }
  | { status: "loading" }
  | { status: "ready"; preview: LocalLogoPreview }
  | { status: "error"; message: string };
