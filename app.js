// ==============================================================================
// ☕ VARSAYILAN AYARLAR + URL (?d=...) İLE KİŞİYE ÖZEL LİNK DESTEĞİ
// ==============================================================================
const DEFAULT_CONFIG = {
    herName: "Defne",
    hisName: "Emre",
    whatsappPhone: "",
    songUrl: "",
    headline: "Sıradan bir mesaj atmak istemedim.",
    subtitle: "İğneyi plağa bırak, 30 saniyelik mini bir sürprizim var.",
    cards: [
        "Uzun zamandır aklımdaydı ama doğru anı bekledim.",
        "Seninle sohbet ederken zaman gerçekten çok hızlı geçiyor.",
        "Bunu güzel bir buluşmayla taçlandıralım dedim.",
    ],
    question: "Benimle bir date'e çıkar mısın?",
    places: ["3. Nesil Kahveci", "İtalyan Restoranı", "Sahil & Gün Batımı", "Butik Sinema"],
    days: ["Cuma Akşamı", "Cumartesi", "Pazar"],
};

function loadConfigFromUrl() {
    try {
        const params = new URLSearchParams(window.location.search);
        const raw = params.get("d") || (window.location.hash.startsWith("#d=") ? window.location.hash.slice(3) : "");
        if (!raw) return { ...DEFAULT_CONFIG };
        const json = decodeURIComponent(escape(atob(decodeURIComponent(raw))));
        const p = JSON.parse(json);
        const parsed = {
            herName: p.a ?? p.herName,
            hisName: p.b ?? p.hisName,
            whatsappPhone: p.w ?? p.whatsappPhone,
            songUrl: p.s ?? p.songUrl,
            headline: p.h ?? p.headline,
            subtitle: p.u ?? p.subtitle,
            question: p.q ?? p.question,
            cards: p.c ?? p.cards,
            places: p.p ?? p.places,
            days: p.d ?? p.days,
        };
        const out = { ...DEFAULT_CONFIG };
        if (parsed.herName) out.herName = parsed.herName;
        if (parsed.hisName) out.hisName = parsed.hisName;
        if (parsed.whatsappPhone !== undefined) out.whatsappPhone = parsed.whatsappPhone;
        if (parsed.songUrl) out.songUrl = parsed.songUrl;
        if (parsed.headline) out.headline = parsed.headline;
        if (parsed.subtitle) out.subtitle = parsed.subtitle;
        if (parsed.question) out.question = parsed.question;
        if (Array.isArray(parsed.cards) && parsed.cards.length === 3) out.cards = parsed.cards;
        if (Array.isArray(parsed.places) && parsed.places.length > 0) out.places = parsed.places;
        if (Array.isArray(parsed.days) && parsed.days.length > 0) out.days = parsed.days;
        return out;
    } catch {
        return { ...DEFAULT_CONFIG };
    }
}

const DATE_CONFIG = loadConfigFromUrl();

(function () {
    const $ = (id) => document.getElementById(id);

    const state = {
        place: DATE_CONFIG.places[0],
        day: DATE_CONFIG.days[0],
        vibe: "Sakin & Keyifli",
        note: "",
        noClicks: 0,
    };

    // Synthesize realistic vinyl needle drop + warm crackle via Web Audio API (0 KB assets)
    function playVinylNeedleSound() {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const dur = 0.9;
            const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
            const ch = buf.getChannelData(0);

            for (let i = 0; i < ch.length; i++) {
                const t = i / ctx.sampleRate;
                // Soft warm needle thump at t=0.04s
                const thump = t < 0.12 ? Math.sin(t * 2 * Math.PI * 68) * Math.exp(-t * 36) * 0.28 : 0;
                // Subtle surface hiss
                const hiss = (Math.random() * 2 - 1) * 0.018 * Math.min(1, t * 8) * Math.exp(-t * 1.4);
                // Sparse organic vinyl crackle pops
                const pop = Math.random() > 0.9965 ? (Math.random() * 2 - 1) * 0.22 : 0;
                ch[i] = thump + hiss + pop;
            }

            const src = ctx.createBufferSource();
            src.buffer = buf;
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 1800;
            filter.Q.value = 0.7;
            src.connect(filter);
            filter.connect(ctx.destination);
            src.start();
            setTimeout(() => ctx.close().catch(() => {}), 1200);
        } catch {
            // Audio blocked or unsupported — ignore gracefully
        }
    }

    // Optional Spotify embed or direct MP3 playback
    function extractSpotifyTrackId(url) {
        if (!url) return null;
        const m = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?track\/([A-Za-z0-9]+)/);
        return m ? m[1] : null;
    }

    const spotifyTrackId = extractSpotifyTrackId(DATE_CONFIG.songUrl);
    const hasDirectAudio = Boolean(DATE_CONFIG.songUrl && !spotifyTrackId);
    const customAudio = $('customAudio');

    if (spotifyTrackId) {
        $('musicBar').hidden = false;
        $('spotifyWrap').hidden = false;
        $('spotifyWrap').innerHTML = `<iframe src="https://open.spotify.com/embed/track/${spotifyTrackId}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
    } else if (hasDirectAudio) {
        customAudio.src = DATE_CONFIG.songUrl;
        $('musicBar').hidden = false;
        $('audioToggleBtn').hidden = false;
        $('audioToggleBtn').addEventListener('click', () => {
            if (customAudio.paused) {
                customAudio.play().then(() => { $('audioToggleBtn').textContent = '♫ MÜZİK: AÇIK'; }).catch(() => {});
            } else {
                customAudio.pause();
                $('audioToggleBtn').textContent = '♫ MÜZİK: KAPALI';
            }
        });
    }

    // Hydrate dynamic content from URL / config
    const coupleUpper = `${DATE_CONFIG.herName.toLocaleUpperCase('tr-TR')} × ${DATE_CONFIG.hisName.toLocaleUpperCase('tr-TR')}`;
    document.title = `SIDE A · ${DATE_CONFIG.herName} İçin Özel Davet`;
    $('vinylName').textContent = DATE_CONFIG.herName.toLocaleUpperCase('tr-TR');
    $('rCouple').textContent = coupleUpper;
    $('fCouple').textContent = coupleUpper;

    const h1 = document.querySelector('#scene1 .editorial-h1');
    if (h1 && DATE_CONFIG.headline) h1.textContent = DATE_CONFIG.headline;
    const sub = document.querySelector('#scene1 .deck-sub');
    if (sub && DATE_CONFIG.subtitle) sub.textContent = DATE_CONFIG.subtitle;

    const qH2 = document.querySelector('#questionSheet .editorial-h2');
    if (qH2 && DATE_CONFIG.question) qH2.textContent = DATE_CONFIG.question;

    document.querySelectorAll('.coaster .coaster-back p').forEach((p, idx) => {
        if (DATE_CONFIG.cards[idx]) p.textContent = DATE_CONFIG.cards[idx];
    });

    // Hydrate Places & Days buttons dynamically
    const placeGrid = document.querySelector('.tactile-grid[data-group="place"]');
    if (placeGrid) {
        placeGrid.innerHTML = '';
        DATE_CONFIG.places.forEach((p, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 't-key' + (i === 0 ? ' active' : '');
            btn.dataset.val = p;
            btn.textContent = p;
            placeGrid.appendChild(btn);
        });
    }

    const dayGrid = document.querySelector('.tactile-grid[data-group="day"]');
    if (dayGrid) {
        dayGrid.innerHTML = '';
        DATE_CONFIG.days.forEach((d, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 't-key' + (i === 0 ? ' active' : '');
            btn.dataset.val = d;
            btn.textContent = d;
            dayGrid.appendChild(btn);
        });
    }

    const dots = Array.from(document.querySelectorAll('.p-dot'));
    function goScene(num, statusText) {
        [1, 2, 3, 4].forEach((n) => {
            $(`scene${n}`).hidden = n !== num;
        });
        dots.forEach((d, i) => {
            d.classList.toggle('active', i === num - 1);
            d.classList.toggle('done', i < num - 1);
        });
        $('topStatus').textContent = statusText;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // SCENE 1: Drop tonearm, play vinyl crackle (+ optional audio) & spin vinyl, then glide to Scene 2
    $('dropNeedleBtn').addEventListener('click', () => {
        playVinylNeedleSound();
        if (hasDirectAudio) {
            customAudio.play().then(() => { $('audioToggleBtn').textContent = '♫ MÜZİK: AÇIK'; }).catch(() => {});
        }
        $('tonearm').classList.add('dropped');
        $('vinylDisc').classList.add('spinning');
        $('topStatus').textContent = 'ÇALIYOR ▶';
        $('dropNeedleBtn').disabled = true;
        setTimeout(() => goScene(2, 'ADIM 01 / 03'), 800);
    });

    // SCENE 2: Flip 3 coasters to unlock the question
    const flipped = new Set();
    document.querySelectorAll('.coaster').forEach((card) => {
        card.addEventListener('click', () => {
            card.classList.toggle('flipped');
            flipped.add(card.dataset.idx);
            if (flipped.size >= 3) {
                $('questionSheet').hidden = false;
                $('topStatus').textContent = 'SORU AÇILDI';
            }
        });
    });

    // Witty "404 Stokta Yok" No button
    const noMessages = [
        "HATA 404: 'Hayır' seçeneği geçici olarak stokta yok.",
        "SİSTEM UYARISI: Kahveler benden, tekrar dene ☕",
        "ONAY GEREKİYOR: Bu buton artık 'Evet' olarak güncellendi →",
    ];
    $('noDateBtn').addEventListener('click', () => {
        state.noClicks++;
        const toast = $('noErrorToast');
        toast.hidden = false;
        toast.textContent = noMessages[Math.min(state.noClicks - 1, noMessages.length - 1)];
        toast.style.animation = 'none';
        void toast.offsetWidth;
        toast.style.animation = '';

        if (state.noClicks >= 3) {
            $('noDateBtn').textContent = 'Peki tamam, çıkalım :)';
            $('noDateBtn').addEventListener('click', () => goScene(3, 'MİKSER AÇIK'), { once: true });
        }
    });

    $('yesDateBtn').addEventListener('click', () => goScene(3, 'MİKSER AÇIK'));

    // SCENE 3: Tactile Date Mixer + Live Receipt Sync
    function syncReceipt() {
        $('rPlace').textContent = state.place;
        $('rDay').textContent = state.day;
        $('rVibe').textContent = state.vibe;
        $('fPlace').textContent = state.place;
        $('fDay').textContent = state.day;
        $('fVibe').textContent = state.vibe;

        const hasNote = state.note.length > 0;
        $('rNoteRow').hidden = !hasNote;
        $('fNoteRow').hidden = !hasNote;
        $('rNote').textContent = state.note;
        $('fNote').textContent = state.note;
    }
    syncReceipt();

    $('extraNoteInput').addEventListener('input', (e) => {
        state.note = e.target.value.trim();
        syncReceipt();
    });

    document.querySelectorAll('.tactile-grid').forEach((grid) => {
        const group = grid.dataset.group;
        grid.addEventListener('click', (e) => {
            const key = e.target.closest('.t-key');
            if (!key) return;
            grid.querySelectorAll('.t-key').forEach((k) => k.classList.remove('active'));
            key.classList.add('active');
            state[group] = key.dataset.val;
            syncReceipt();
        });
    });

    $('vibeSlider').addEventListener('input', (e) => {
        const v = Number(e.target.value);
        state.vibe = v < 34 ? 'Sakin & Keyifli' : v < 68 ? 'Dengeli & Tatlı' : 'Eğlence & Macera';
        $('vibeReadout').textContent = state.vibe;
        syncReceipt();
    });

    // SCENE 3 -> SCENE 4: Print thermal receipt + slam rubber stamp
    $('printReceiptBtn').addEventListener('click', () => {
        syncReceipt();
        goScene(4, 'ONAYLANDI ✓');
    });

    $('backEditBtn').addEventListener('click', () => goScene(3, 'MİKSER AÇIK'));

    function buildMessage() {
        let txt = `Date fişim kesildi! ☕✨\n• Mekan: ${state.place}\n• Gün: ${state.day}\n• Vibe: ${state.vibe}`;
        if (state.note) txt += `\n• Notum: ${state.note}`;
        txt += `\n• Hesap: 0,00 ₺ (Senden :))`;
        return txt;
    }

    function normalizePhone(raw) {
        let d = (raw || '').replace(/\D/g, '');
        if (!d) return '';
        if (d.startsWith('00')) d = d.slice(2);
        if (d.startsWith('900') && d.length === 13) d = '90' + d.slice(3);
        if (d.length === 11 && d.startsWith('0')) d = '90' + d.slice(1);
        else if (d.length === 10 && d.startsWith('5')) d = '90' + d;
        return d;
    }

    $('sendWaBtn').addEventListener('click', () => {
        const msg = encodeURIComponent(buildMessage());
        const phone = normalizePhone(DATE_CONFIG.whatsappPhone);
        const url = phone
            ? `https://wa.me/${phone}?text=${msg}`
            : `https://wa.me/?text=${msg}`;
        window.open(url, '_blank', 'noopener');
    });

    $('copyPlanBtn').addEventListener('click', () => {
        navigator.clipboard.writeText(buildMessage()).then(() => {
            $('copyPlanBtn').textContent = 'Fiş Kopyalandı ✓';
            setTimeout(() => { $('copyPlanBtn').textContent = 'Planı Kopyala'; }, 2200);
        });
    });
})();
