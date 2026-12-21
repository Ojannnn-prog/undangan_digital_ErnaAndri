import { VIOLET_PAPILLON_DUMMY } from "@/data/wedding-dummy";

export const WA_TEMPLATE_SETTING_KEY = "wa_caption_template";

export const DEFAULT_WA_CAPTION_TEMPLATE = `Assalamu'alaikum Wr. Wb. / Salam Sejahtera,

Kepada Yth. Bapak/Ibu/Saudara/i *{nama}*,

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada acara pernikahan kami:

*Erna Yuningsih, S.Pd.*
&
*Andri Mulyadi*

Hari/Tanggal: *Sabtu, 02 Januari 2027*
Akad Nikah: 09.00 – 11.00 WIB
Resepsi: 11.00 – 14.00 WIB
Lokasi: Dsn. Babakan Citaman RT 02/01, Bojongloa, Kec. Buahdua, Kab. Sumedang

Berikut tautan undangan digital khusus untuk Anda:
{link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir. Terima kasih.

Hormat kami,
*Erna & Andri beserta Keluarga*`;

export function renderWaCaption(
  template: string,
  guestName: string,
  inviteLink: string
): string {
  const akad = VIOLET_PAPILLON_DUMMY.events[0];
  const resepsi = VIOLET_PAPILLON_DUMMY.events[1];
  return template
    .replace(/\{nama\}/gi, guestName)
    .replace(/\{link\}/gi, inviteLink)
    .replace(/\{mempelai\}/gi, "Erna & Andri")
    .replace(/\{tanggal\}/gi, "Sabtu, 02 Januari 2027")
    .replace(
      /\{waktu\}/gi,
      `Akad ${akad?.timeLabel ?? "09.00 - 11.00 WIB"}, Resepsi ${resepsi?.timeLabel ?? "11.00 - 14.00 WIB"}`
    )
    .replace(
      /\{lokasi\}/gi,
      "Dsn. Babakan Citaman RT 02/01, Bojongloa, Kec. Buahdua, Kab. Sumedang"
    )
    .replace(
      /\{maps\}/gi,
      "https://goo.gl/maps/GmrZ7BtFyJrMoHhp6?g_st=aw"
    );
}
