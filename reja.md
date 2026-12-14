# ALGORIX TEAM — STRATEGIK VA TEXNIK REJA

## AI INTERVIEW COACH: TO‘LIQ LOYIHA REJASI VA JAMOA SPRINT TIZIMI

Rezyume asosida real texnik va HR suhbatlarga tayyorlovchi AI platforma arxitekturasi, 4 haftalik yo‘l xaritasi va jamoa rollari bo‘yicha operatsion qo‘llanma

| Parametr | Tafsilotlar |
| --- | --- |
| **Loyiha nomi** | AI Interview Coach (Algorix EdTech / HRTech yo‘nalishi) |
| **Jamoa rahbari (PM)** | Azizbek Abdunazarov (Axi) — Project Manager & Backend/AI Lead |
| **Jamoa tarkibi** | Speakerlar (@Baraka_bob, @durigul, r), Creator/Dev (@arozixon, @Madon_0111), Software/Sec (@Ravshanbe_6) |
| **Ishlash modeli** | Haftalik Agile Sprint (Dushanba Kickoff → Chorshanba Sync → Juma Demo Day) |
| **Maqsadli muddat** | 4 hafta (1-hafta: Konsepsiya & Dizayn \| 2-3-hafta: MVP Qurish \| 4-hafta: Test & Pitch) |

---

## 1. Loyiha Konsepsiyasi va Muammo Tahlili

### 1.1. Hal qilinayotgan muammo
Har yili minglab talabalar, junior dasturchilar va yosh mutaxassislar texnik bilimga ega bo‘lishiga qaramay, ishga kirish suhbatlarida (interview) muvaffaqiyatsizlikka uchraydi. Asosiy sabab — rezyumedagi loyihalarni himoya qila olmaslik, hayajon va kutilmagan texnik/HR savollarga tizimli javob bera olmaslikdir.

### 1.2. Taklif etilayotgan yechim
Foydalanuvchi platformaga kirib o‘z yo‘nalishini (masalan: IT / Backend, Frontend, Marketing, Moliya) tanlaydi va rezyumesini (PDF) yuklaydi. AI tizimi rezyumedagi har bir texnologiya, loyiha va tajribani chuqur tahlil qilib, nomzod bilan real intervyu o‘tkazadi. Suhbat yakunida foydalanuvchiga xatolari, kuchli tomonlari va har bir savolga 'Ideal javob' (coaching) taqdim etiladi.

> [!WARNING]
> **MUHIM OGOHLANTIRISH (SENIOR ENGINEERING QOIDASI): SCOPE CREEP TUZOG‘I**
>
> Ko‘ngilli (volunteer) jamoada bir vaqtning o‘zida ham texnik intervyu, ham rezyume tahlili, ham psixologik testlar va ovozli suhbatni boshlash loyihani o‘ldiradi. Shu sababli MVP (v1.0) faqat bitta asosiy oqimga fokus qiladi: **Yo‘nalish tanlash + PDF Resume yuklash → 5-7 ta chuqur AI savol → Xatolar tahlili va Ideal javob o‘rgatish.** Psixologik testlar va ovozli rejim v2.0 bosqichiga o‘tkaziladi.

### 1.3. Oddiy ChatGPT'dan asosiy ustunliklarimiz (Nega aynan biz?)
- **Rezyume asosida chuqur savol-javob:** Foydalanuvchi rezyumesi tizimli JSON profilga ajratiladi va AI rezyumedagi aniq loyihalarni 'kovlab' (deep-dive) savol beradi (masalan: `'Rezyumeda PostgreSQL yozibsiz, 1 million qatorli jadvalda sekinlashuv bo‘lsa qanday hal qilasiz?'`).
- **O‘rgatuvchi rejim (Active Coaching):** Har bir javobdan so‘ng AI shunchaki 'yaxshi' yoki 'yomon' demaydi, balki HR va Senior muhandis kutgan aniq javob shablonini (STAR metodi yoki texnik asoslash) o‘rgatadi.
- **Mahalliy bozor va ko‘p tillilik:** O‘zbek, rus va ingliz tillarida mahalliy IT va biznes bozori talablariga moslashtirilgan maxsus baholash mezonlari (Rubric).

---

## 2. Jamoa Tuzilmasi va Mas'uliyatlar Taqsimoti

Jamoa ko‘ngilli asosda ishlaganligi sababli, har bir a'zoning vazifasi aniq o‘lchanadigan natija (deliverable) bilan belgilanadi. Quyidagi jadvalda har bir rolning loyihadagi asosiy o‘rni ko‘rsatilgan:

| Rol | Mas'ullar | Asosiy vazifalar | Kutilayotgan natija (Deliverable) |
| --- | --- | --- | --- |
| **Project Manager & Tech Lead** | Azizbek (Axi) | Jamoani boshqarish, haftalik sprintlarni rejalashtirish, Backend va AI API arxitekturasini qurish, chorshanba va juma yig‘ilishlarini o‘tkazish. | Ishlaydigan Backend API, AI integratsiya, tizimli boshqaruv va yakuniy mahsulot. |
| **Speaker & Market Research** | @Baraka_bob, @durigul, r | Raqobatchilarni o‘rganish, talabalar va HR'lar orasida muammoni tasdiqlash (Customer Discovery), Pitch Deck tayyorlash va hakamlar oldida taqdimot qilish. | Raqobatchilar tahlili jadvali, 3 daqiqalik Pitch matni va 6-8 slayddan iborat prezentatsiya. |
| **Creator & Developer** | @arozixon, @Madon_0111 | Foydalanuvchi oqimi (User Flow), Figma UI/UX dizayn, Frontend qismini yig‘ish, foydalanuvchi tajribasini qiziqarli qiluvchi kreativ funksiyalar o‘ylab topish. | Figma dizayn maketlari, responsiv Frontend interfeys va kreativ intervyu rejimlari. |
| **Software, QA & Security** | @Ravshanbe_6 | AI prompt mantiqini tuzish, tizim xavfsizligi (shaxsiy rezyume ma'lumotlarini himoyalash, Prompt Injection), tizimni sinovdan o‘tkazish va texnik hujjat yozish. | System Prompt hujjati, xavfsizlik cheklisti, bug-reportlar va 1 betlik texnik tushuntirish. |

---

## 3. Jamoaning Haftalik Ish Ritmi (Weekly Agile Sprint)

Ko‘ngilli jamoada intizomni ushlab turish uchun har hafta qat'iy bir xil ritmda ishlanadi. Vazifalar kichik va 3-4 kun ichida bajariladigan hajmda beriladi:

| Kun | Tadbir nomi | Davomiyligi | Maqsad va bajariladigan ishlar |
| --- | --- | --- | --- |
| **Dushanba (20:00)** | Sprint Kickoff | 20-30 daqiqa | Haftalik maqsad e'lon qilinadi. Har bir rolga aniq task va Payshanba 21:00 gacha deadline beriladi. |
| **Chorshanba (21:00)** | Mid-week Sync | 15 daqiqa | Tezkor tekshiruv: kim qayerda to‘xtab qoldi, skrinshot/progress ko‘rsatish va to‘siqlarni yechish. |
| **Payshanba (21:00)** | Task Submission | Deadline | Barcha a'zolar o‘z vazifalarini (Figma link, hujjat, kod, slayd) umumiy guruhga topshiradi. |
| **Juma (20:00)** | Demo & Pitch Day | 40 daqiqa | Creator dizayn/kodni ko‘rsatadi, Software texnik tahlil beradi, Speakerlar 3 daqiqalik pitch qiladi. |

---

## 4. 1-Haftalik Batafsil Vazifalar Ro‘yxati (Sprint #1)

### 4.1. Speakerlar (@Baraka_bob, @durigul, r) — Bozor va Pitch
- **Task 1 (Raqobatchilar tahlili):** Xorijiy va mahalliy 3 ta raqobatchini (Pramp, Final Round AI, Google Interview Warmup) tahlil qilish. Ularning narxi, kamchiliklari va bizning 3 ta asosiy ustunligimizni yozish.
- **Task 2 (Muammo validatsiyasi):** Kamida 5 nafar talaba yoki ish izlovchi bilan 5 daqiqalik suhbat o‘tkazib, ular intervyuda nimadan ko‘proq qo‘rqishini aniqlash.
- **Task 3 (Pitch Deck):** Juma kungi Demo Day uchun 3 daqiqalik Pitch matni va 6 slayddan iborat (Muammo, Yechim, Bozor, Raqobatchilar, Monetizatsiya, Jamoa) prezentatsiya tayyorlash.

### 4.2. Creator / Developer (@arozixon, @Madon_0111) — Dizayn va Kreativ
- **Task 1 (4 ta asosiy ekran dizayni):** Foydalanuvchi saytga kirganidan natija olguncha bo‘lgan 4 ta asosiy ekranning Figma dizaynini chizish: (1) Bosh sahifa va yo‘nalish tanlash, (2) PDF Resume yuklash oynasi, (3) Jonli AI intervyu chat/oynasi, (4) Yakuniy tahlil va 'Ideal javob' ekrani.
- **Task 2 (Kreativ rejimlarni loyihalash):** Intervyu jarayonini qiziqarli qilish uchun 3 xil suhbatdosh personasini o‘ylab topish: `'Do‘stona Mentor'`, `'Qattiqqo‘l HR'` va `'Senior Tech Lead'`.

### 4.3. Software, QA & Security (@Ravshanbe_6) — Mantiq va Xavfsizlik
- **Task 1 (AI Prompt mantiqi):** AI foydalanuvchi rezyumesidan umumiy emas, aynan rezyumedagi loyiha va texnologiyalarga bog‘langan 5 ta chuqur savol tuzishi uchun System Prompt shablonini yozish.
- **Task 2 (Data Privacy & Security):** Rezyumedagi shaxsiy ma'lumotlar (telefon, email, manzil) uchinchi tomonga chiqib ketmasligi (PII masking) va foydalanuvchi AI'ni chalg‘itmasligi (Prompt Injection himoyasi) bo‘yicha xavfsizlik qoidalarini yozish.
- **Task 3 (Texnik hujjat):** Hakamlar texnik savol berganda Speakerlar qiynalmasligi uchun tizim qanday ishlashini (`PDF → Text → AI → Natija`) 1 betlik sodda sxemada tushuntirib berish.

---

## 5. Texnik Arxitektura va Mahsulot Oqimi (MVP v1.0)

Loyihani tez, arzon va kengaytiriluvchan (scalable) qurish uchun quyidagi texnologik stek va ma'lumotlar oqimi tavsiya etiladi:

| Qatlam (Layer) | Tavsiya etilgan texnologiya | Vazifasi va asoslash |
| --- | --- | --- |
| **Frontend** | React / Next.js yoki HTML/Tailwind CSS | Tezkor interfeys, PDF yuklash formasi, intervyu chat oynasi va natijalar dashboardi. |
| **Backend API** | Python (FastAPI yoki Django REST Framework) | Foydalanuvchi sessiyalarini boshqarish, PDF fayllarni qayta ishlash va AI bilan bog‘lanish. |
| **PDF Parser** | PyPDF / pdfplumber | Yuklangan PDF rezyumedan matnni toza ajratib olish va keraksiz belgilarni tozalash. |
| **AI Engine** | Google Gemini API / OpenAI API (Structured Output) | Rezyumeni JSON formatga o‘girish, savollar generatsiya qilish va javoblarni baholash. |
| **Database & Cache** | PostgreSQL + Redis | PostgreSQL'da foydalanuvchi natijalari, Redis'da esa faol intervyu sessiyasi holatini saqlash. |
| **Security Layer** | Rate Limiting, File Validation, PII Filter | Faqat haqiqiy PDF (max 5MB) qabul qilish, API spamdan himoya va shaxsiy ma'lumotlarni tozalash. |

### 5.1. Tizimning ishlash algoritmi (User & System Flow)
1. **1-qadam (Input):** Foydalanuvchi yo‘nalishni tanlaydi (masalan: Junior Python Backend), qiyinlik darajasini belgilaydi va PDF rezyumesini yuklaydi.
2. **2-qadam (Resume Parsing):** Backend faylni tekshiradi (hajmi, formati), matnni ajratib oladi va shaxsiy raqamlarni maskalaydi. AI rezyumedan asosiy ko‘nikmalar (skills) va loyihalarni JSON ko‘rinishida ajratib oladi.
3. **3-qadam (Adaptive Interview):** AI suhbatni boshlaydi: 1-savol tanishuv va tajriba haqida, 2-4-savollar rezyumedagi aniq texnologiya va loyihalar bo‘yicha chuqur texnik savollar, 5-savol esa muammoli vaziyat (case-study) bo‘yicha beriladi.
4. **4-qadam (Feedback & Coaching):** Suhbat tugagach, AI har bir javobni 10 ballik tizimda baholaydi, nomzodning zaif nuqtalarini ko‘rsatadi va har bir savol uchun 'Qanday javob berish kerak edi?' blokini taqdim etadi.

---

## 6. 4 Haftalik Rivojlantirish Yo‘l Xaritasi (Roadmap)

| Hafta | Asosiy bosqich | Bajariladigan asosiy ishlar | Hafta yakuni natijasi |
| --- | --- | --- | --- |
| **1-hafta** | Konsepsiya, Tadqiqot va Dizayn | Raqobatchilar tahlili, 4 ta asosiy ekranning Figma dizayni, AI System Prompt tuzish, Pitch Deck tayyorlash. | Tasdiqlangan dizayn, tayyor Pitch Deck va texnik spetsifikatsiya. |
| **2-hafta** | Core Backend & Frontend Skeleton | FastAPI backend ko‘tarish, PDF parser integratsiyasi, AI bilan savol-javob API yozish, Frontend sahifalarini kodlash. | Rezyume yuklab, AI bilan matnli suhbat qila oladigan ishchi prototip (Alpha). |
| **3-hafta** | Coaching Engine & Security | Yakuniy tahlil va 'Ideal javob' generatorini qo‘shish, xavfsizlik testlari (QA), buglarni tuzatish, UI animatsiyalar. | To‘liq ishlaydigan MVP v1.0 va xavfsizlik tekshiruvidan o‘tgan tizim. |
| **4-hafta** | Beta Test, Launch & Pitch | 20-30 nafar talaba/dasturchida real test o‘tkazish, fikr-mulohazalar asosida yaxshilash, Hackathon/tanlovlarga topshirish. | Real foydalanuvchilarga ega tayyor startap mahsulot va Demo Day taqdimoti. |

---

## 7. Project Manager Uchun Oltin Qoidalar (Jamoani Saqlab Qolish)

- **Motivatsiya va e'tirof:** Pul to‘lanmaydigan jamoada odamlar o‘zini rivojlanayotganini, kuchli portfolio yig‘ayotganini va kelajakdagi yutuqlarda ulushi borligini his qilishi kerak. Har bir a'zoning ismini loyiha taqdimotida va GitHub/saytda alohida ko‘rsating.
- **Mas'uliyat nazorati:** Agar kimdir ketma-ket 2 hafta sababsiz vazifa bajarmasa, jamoa ruhiyatini tushirmaslik uchun u bilan alohida gaplashib, rolini yengillashtiring yoki zaxiraga o‘tkazing.
- **Aniq format va muddat:** Vazifa berayotganda `'dizayn qil'` emas, `'Payshanba 21:00 gacha Figma'da 4 ta ekranning linkini tashla'` shaklida aniq o‘lchov qo‘ying.

> [!IMPORTANT]
> **KEYINGI QADAM (BUGUNGI HARAKAT)**
>
> Ushbu hujjatdagi 4-bo‘lim (1-haftalik vazifalar) matnini jamoa guruhiga tashlang, Dushanba kungi Kickoff vaqtini belgilang va barchadan vazifani qabul qilgani haqida tasdiq oling.
