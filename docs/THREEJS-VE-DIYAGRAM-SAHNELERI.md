# Three.js ve diyagram sahneleri — geliştirme önerisi

Tarih: 2026-11-28 · Durum: tasarım/backlog; mevcut kod değiştirilmedi.

İlham: kod tabanlı video üretiminde Three.js ve görsel akış şemaları. Bu projede prompt → project.json → React/Remotion kompozisyonu zaten var; README'ye göre prompt ayrıştırması deterministik, LLM veya TTS dahil değil. Yeni motor kurmak yerine kompozisyon seçeneklerini genişlet.

## P0: Temeli ölç

[src/story-video.tsx](../src/story-video.tsx), [src/types.ts](../src/types.ts), [src/root.tsx](../src/root.tsx) ve package.json'u incele. Mevcut örnek render ve testleri çalıştır, süre/FPS/çıktı boyutunu kaydet. Remotion ve eklentilerin sürüm uyumunu ve lisans koşullarını uygulamadan önce doğrula.

## P1: Geriye uyumlu sahneler

- Öneri: mevcut sahne alanlarına isteğe bağlı renderer/type ekle: text (varsayılan), diagram, three. Eski project.json aynı sonucu vermeli.
- diagram: sade SVG/React akış kutuları ve okları, her düğüm için giriş karesi; [Flowboard Studio](https://github.com/Mert-Oezdemir/flowboard-studio) export adaptörü ayrı tutulur.
- three: küçük parametrik sahne şablonları (geometri, kamera, renk, dönüş), güvenilir yerel varlıklar. React Three Fiber / uygun Remotion entegrasyonunun gerekliliğini bir prototiple değerlendir; paket eklemeden önce sürümleri doğrula. Animasyonu Remotion frame ve FPS değerlerinden türet; tarayıcı duvar saati kullanılmasın.
- Model yükleme veya WebGL başarısızlığında açık hata ya da belirlenmiş 2B fallback. Ön yükleme ve shader hazırlığı tamamlanmadan kare alma.
- Ajan yalnızca doğrulanan veriyi üretir; kullanıcı metninden keyfi JavaScript, shell veya dış URL çalıştırma yok. Prompt→sahne mevcut yerel yolunun dışına otomatik API çağrısı ekleme.

## P2: İçerik paketleri

Bir konu → kısa giriş → açıklayıcı sahneler → tek cümle paylaşım + video + isteğe bağlı tek kare görsel. 9:16 / 16:9 kompozisyonları koru; 1:1 veya 4:5 isteğe bağlı yeni preset olarak düşün. Kaynak ve lisans notları, Türkçe okunurluk, mobil güvenli alan. [Video Edit Workbench](https://github.com/Mert-Oezdemir/video-edit-workbench) ile ilk paylaşım dosya tabanlı MP4 handoff olsun; zaman çizelgelerini erken birleştirme.

## Kabul ölçütleri

- [ ] Eski örnekler ve npm run check geçer.
- [ ] 3 saniyelik 3B ve diyagram sahnesi iki mevcut formatta render edilir; ffprobe ile süre/FPS/boyut kontrolü.
- [ ] Seçili kareler tekrarlı renderda belirlenen tolerans içinde kalır; asset hatası raporlanır.
- [ ] GPU yoksa belgelenmiş fallback/hata; yeni bağımlılıklar isteğe bağlı, ücretli servis zorunlu değil.
- [ ] Hazır yayın veya viral başarı iddiası yok; önizleme insan tarafından incelenir.

Öncelik: tek diyagram ve tek parametrik 3B örnek, sonra gerekirse genişlet.
