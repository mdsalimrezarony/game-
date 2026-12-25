import type { Knowledge } from "./types";
const k = (id: string, kind: Knowledge["kind"], en: string, bn: string, ben: string, bbn: string, basis: Knowledge["basis"], words: string[], url?: string): Knowledge => ({ id, kind, title: { en, bn }, body: { en: ben, bn: bbn }, basis, words, url });
/** What the planner may cite. Kept apart from people's trips. */
export const KB: Knowledge[] = [
  k("KB-01", "stop", "Weavers' yard, 0 m", "তাঁতিপাড়া, ০ মি", "The ride starts here. Shataranji hang on bamboo rails to dry.", "এখান থেকে যাত্রা শুরু। বাঁশের আড়ায় শতরঞ্জি শুকায়।", "Source", ["shataranji", "s0"], "https://en.banglapedia.org/index.php/Shataranji"),
  k("KB-02", "stop", "Tube well, 250 m", "টিউবওয়েল পাড়, ২৫০ মি", "Rest here to get your breath back.", "এখানে জিরিয়ে দম ফেরাও।", "Challenge brief", ["s1"]),
  k("KB-03", "stop", "River bank, 500 m", "নদীর পাড়, ৫০০ মি", "The road runs near the Ghaghat. A culvert at 470 m narrows it to 3 m.", "রাস্তা ঘাঘট নদীর কাছ দিয়ে যায়। ৪৭০ মিটারে কালভার্টে রাস্তা ৩ মিটার।", "Design value", ["s2"]),
  k("KB-04", "stop", "Tea stall, 750 m", "চায়ের দোকান, ৭৫০ মি", "A second place to rest. The bank has broken away on the right just after it.", "জিরানোর আরেক জায়গা। এর ঠিক পরেই ডান পাশের পাড় ভাঙা।", "Challenge brief", ["s3"]),
  k("KB-05", "stop", "Primary school, 1,000 m", "প্রাথমিক বিদ্যালয়, ১০০০ মি", "Children walk on the road here. Ring early.", "এখানে বাচ্চারা রাস্তায় হাঁটে। আগে থেকে ঘণ্টা দাও।", "Challenge brief", ["s4"]),
  k("KB-06", "stop", "Bamboo grove, 1,250 m", "বাঁশঝাড়, ১২৫০ মি", "A bamboo bridge comes just before it, 2.6 m wide.", "এর আগেই বাঁশের সাঁকো, চওড়া ২.৬ মিটার।", "Design value", ["s5"]),
  k("KB-07", "stop", "Weekly haat, 1,500 m", "সাপ্তাহিক হাট, ১৫০০ মি", "The last stop. Everything still on the van is delivered here.", "শেষ থামা। ভ্যানে যা থাকে সব এখানে নামে।", "Challenge brief", ["s6"]),
  k("KB-08", "road", "First half is gentle", "প্রথম অর্ধেক সহজ", "Up to 500 m the tightest bend has a radius of about 13 m.", "৫০০ মিটার পর্যন্ত সবচেয়ে সরু বাঁকের ব্যাসার্ধ প্রায় ১৩ মিটার।", "Design value", ["early"]),
  k("KB-09", "road", "School bends", "স্কুলের বাঁক", "Between 1,000 m and 1,250 m bends tighten to about 6 m.", "১০০০ থেকে ১২৫০ মিটারে বাঁক প্রায় ৬ মিটারে নেমে আসে।", "Design value", ["school"]),
  k("KB-10", "road", "The five-metre bend", "পাঁচ মিটারের বাঁক", "At 1,320 m the road turns on a 5 m radius. It is the hardest place on the route.", "১৩২০ মিটারে রাস্তা ৫ মিটার ব্যাসার্ধে ঘোরে। এই পথের সবচেয়ে কঠিন জায়গা।", "Design value", ["last"]),
  k("KB-11", "goods", "Potato sack", "আলুর বস্তা", "About 50 kg each in the game. Heavy, so stack it low.", "খেলায় প্রতি বস্তা প্রায় ৫০ কেজি। ভারী, তাই নিচু করে সাজাও।", "Assumption", ["potato"]),
  k("KB-12", "goods", "Shataranji bundle", "শতরঞ্জির গাঁট", "About 25 kg each in the game. Woven in the Rangpur region and a registered geographical indication since 2021.", "খেলায় প্রতি গাঁট প্রায় ২৫ কেজি। রংপুর অঞ্চলে বোনা, ২০২১ সাল থেকে ভৌগোলিক নির্দেশক পণ্য।", "Source", ["shataranji"], "https://www.wipo.int/web/ip-advantage/w/stories/-rangpur-shataranji-a-geographical-indication-of-bangladesh"),
  k("KB-13", "rule", "When a van tips", "ভ্যান কখন উল্টায়", "It tips when v² / r is more than g × (w/2) × (a/L) / h. A higher load tips sooner.", "v² / r যখন g × (w/2) × (a/L) / h-এর চেয়ে বেশি হয়। মাল যত উঁচু, তত আগে উল্টায়।", "Challenge brief", ["tip"]),
  k("KB-14", "rule", "Four pieces at most", "সর্বোচ্চ চারটি", "The flat bed takes four sacks or bundles. More needs a second trip.", "ভ্যানে চারটি বস্তা বা গাঁট ধরে। বেশি হলে দ্বিতীয় ট্রিপ লাগে।", "Assumption", ["max"]),
  k("KB-15", "custom", "Give way", "পথ ছেড়ে দাও", "Ring the bell or slow down for people and animals. Each time earns 15 points.", "মানুষ ও পশুর জন্য ঘণ্টা দাও বা আস্তে চালাও। প্রতিবার ১৫ পয়েন্ট।", "Challenge brief", ["people"]),
  k("KB-16", "season", "Winter fog and mustard", "শীতের কুয়াশা আর সরিষা", "Fog hides the next bend. Mustard flowers on both sides.", "কুয়াশায় পরের বাঁক দেখা যায় না। দুই পাশে সরিষা ফুল।", "Source", ["winter"], "https://www.prothomalo.com/photo/bangladesh/b1wdq4jadn"),
  k("KB-17", "rule", "Breath (dom)", "দম", "Pedalling flat out empties your breath in under a minute. Running out slows you down and never ends the ride.", "পুরো জোরে চালালে এক মিনিটের আগেই দম ফুরায়। দম ফুরালে গতি কমে, খেলা শেষ হয় না।", "Challenge brief", ["breath"]),
  k("KB-18", "rule", "Helping hand", "শেখার সাহায্য", "Steers a little for you and eases off before sharp bends. Good for a first ride.", "একটু স্টিয়ারিং ধরে দেয়, তীক্ষ্ণ বাঁকের আগে গতি কমায়। প্রথমবারের জন্য ভালো।", "Design value", ["help"]),
];
export const kbById = (id: string) => KB.find((x) => x.id === id);
