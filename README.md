# i2i Systems Office Chase

Tarayicida calisan basit 3D kovalama-kacma oyunu. Oyun React, Vite, Three.js ve React Three Fiber ile hazirlandi.

## Calistirma

```bash
npm install
npm run dev
```

## Proje Gereksinimleri

- Perspective Camera, WebGL renderer, zemin, ambient light ve directional light iceren 3D sahne.
- Ok tuslari veya WASD ile hareket eden kacan karakter.
- Secilebilir kacan karakterler: Asli, Mehmet, Gamze, Eslem, Mustafa.
- Secilebilir kovalayan karakterler: Murat, Dursun Abi, Mennan Abi.
- Ofis girisi, merdiven, ortak alan, toplanti odasi ve mutfak bolumleri.
- Masa, sandalye, tezgah ve buzdolabi gibi basit 3D engeller.
- Her frame guncellenen kovalayan karakter, hareketli engeller ve toplanabilir skor nesneleri.
- Carpismalar icin Sphere ve Box3 tabanli basit bounding volume kontrolleri.
- Skor, Active/Game Over durumu ve yeniden baslatma arayuzu.

## Teorik Bilgi

WebGL, tarayicida GPU kullanarak 2D/3D grafik cizmeyi saglayan dusuk seviyeli bir JavaScript API'sidir; Three.js ve React Three Fiber kamera, materyal, geometri, isik ve renderer gibi ayrintilari daha kolay kullanilabilir hale getirir. Game loop, `requestAnimationFrame` veya R3F'teki `useFrame` ile her ekranda hareket, fizik, carpismalar ve render islemlerini surekli guncelledigi icin interaktif 3D uygulamalarin temelidir. Vanilla Three.js'te sahne genellikle imperative olarak nesne olusturma ve manuel guncelleme uzerinden kurulur. React Three Fiber'da ise 3D sahne React component'leriyle tanimlanir ve state degisiklikleri reactive bir modelle sahneye yansir. Bu projede R3F secildi cunku karakter secimi, skor ve Game Over arayuzu React state'i ile daha temiz yonetilebilir.

## Fotoğraf Ekleme Notu

Karakterlerin kafa kisimlari ayri mesh olarak hazirlandi. Daha sonra portre dosyalari eklendiginde kafa materyaline texture olarak baglanabilir veya karakter ustundeki isim etiketi korunabilir.
