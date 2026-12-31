/** Un message préparé localement ; aucun contact ni service de raccourcissement. */
export function createGreetingShare(name: string, url: string) {
  const title = "Les vœux 2027 de " + name;
  const text = name + " vous souhaite une belle et heureuse année 2027 ! ✨\nDécouvrez nos vœux :";
  const message = text + "\n" + url;
  const local = new URL(url).protocol === "http:";
  return { title, text, message, url, local, whatsappUrl: "https://wa.me/?text=" + encodeURIComponent(message) };
}
