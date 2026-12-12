/* =====================================
   المرجعية الإسلامية 5.0
   Core Architecture, Azkar with Time & Prayer Engine
===================================== */

const Storage = {
    get(key, defaultValue) {
        try {
            const value = localStorage.getItem(key);
            return value !== null ? JSON.parse(value) : defaultValue;
        } catch (e) {
            return defaultValue;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.warn("Storage write error:", e);
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.warn("Storage remove error:", e);
        }
    }
};

const App = {
    openView(viewName) {
        const views = document.querySelectorAll('.view');
        views.forEach(v => v.classList.remove('active-view'));

        const target = document.getElementById(viewName + "-view");
        if (target) {
            target.classList.add('active-view');
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    },

    goHome() {
        this.openView('home');
    },

    init() {
        Settings.load();
        Tasbeeh.load();
        Prayer.loadFromStorage();
        AzkarController.init();
    }
};

const Settings = {
    defaults: {
        darkMode: false,
        vibration: true,
        adhan: false,
        fontSize: 19
    },

    load() {
        const settings = Storage.get("settings", this.defaults);
        if (settings.darkMode) {
            document.body.classList.add("dark-mode");
        }
        document.body.style.fontSize = (settings.fontSize || 19) + "px";
        this.updateThemeIcon(settings.darkMode);
    },

    updateThemeIcon(isDark) {
        const btn = document.getElementById("theme-btn");
        if (btn) {
            btn.innerText = isDark ? "☀️" : "🌙";
        }
    },

    save(newSettings) {
        Storage.set("settings", newSettings);
    },

    toggleDarkMode(state) {
        const settings = Storage.get("settings", this.defaults);
        settings.darkMode = state;
        this.save(settings);
        document.body.classList.toggle("dark-mode", state);
        this.updateThemeIcon(state);
    },

    toggleVibration(state) {
        const settings = Storage.get("settings", this.defaults);
        settings.vibration = state;
        this.save(settings);
    },

    toggleAdhan(state) {
        const settings = Storage.get("settings", this.defaults);
        settings.adhan = state;
        this.save(settings);
    },

    changeFontSize(size) {
        const settings = Storage.get("settings", this.defaults);
        settings.fontSize = size;
        this.save(settings);
        document.body.style.fontSize = size + "px";
    },

    resetApp() {
        localStorage.clear();
        location.reload();
    }
};

const AzkarController = {
    activeSection: "",
    titles: {
        morning: "أذكار الصباح",
        evening: "أذكار المساء",
        sleep: "أذكار النوم",
        wake: "أذكار الاستيقاظ",
        after_prayer: "أذكار بعد الصلاة"
    },
    sectionTimes: {
        morning: "⏰ الوقت: من صلاة الفجر حتى طلوع الشمس",
        evening: "⏰ الوقت: من صلاة العصر حتى غروب الشمس وأول الليل",
        sleep: "⏰ الوقت: عند التوجه إلى الفراش للنوم",
        wake: "⏰ الوقت: فور الاستيقاظ من النوم",
        after_prayer: "⏰ الوقت: عقب السلام من الصلوات الخمس المفروضة"
    },
    dailyWisdom: [
        "قال ﷺ: (بلغوا عني ولو آية)",
        "الاستغفار يفتح الأقفال ويشرح البال.",
        "حافظ على أذكارك، فهي حصنك الحصين.",
        "أحب الكلام إلى الله: سبحان الله وبحمده، سبحان الله العظيم.",
        "صلاة الضحى هي صدقة عن جميع مفاصل جسدك.",
        "اللهم إنك عفو تحب العفو فاعفُ عنا."
    ],

    init() {
        this.renderDailyTip();
        this.closeModal();
    },

    renderDailyTip() {
        const tipBox = document.getElementById("daily-tip");
        if (tipBox) {
            const randomTip = this.dailyWisdom[Math.floor(Math.random() * this.dailyWisdom.length)];
            tipBox.innerHTML = `💡 <b>فائدة اليوم:</b> <br> ${randomTip}`;
        }
    },

    openSection(section) {
        this.activeSection = section;
        const titleEl = document.getElementById("section-title");
        if (titleEl) {
            titleEl.innerText = this.titles[section] || "الأذكار";
        }
        const resetBtn = document.getElementById("reset-nav-btn");
        if (resetBtn) {
            resetBtn.style.display = "inline-block";
        }
        App.openView("azkar");
        this.renderAzkar();
    },

    getZekrTimeLabel(section, item) {
        if (item && item.time) return `⏰ ${item.time}`;
        return this.sectionTimes[section] || "⏰ وقت الذكر المحدد شرعاً";
    },

    renderAzkar() {
        const list = document.getElementById("azkar-list");
        if (!list) return;

        list.innerHTML = "";
        const sourceData = (typeof azkarData !== "undefined" && azkarData[this.activeSection])
            ? azkarData[this.activeSection]
            : [];

        if (!sourceData.length) {
            list.innerHTML = `<div class="zekr-card"><p>لا توجد أذكار متاحة في هذا القسم حالياً.</p></div>`;
            return;
        }

        const banner = document.createElement("div");
        banner.className = "zekr-card zekr-time-banner";
        banner.innerHTML = `<b>${this.sectionTimes[this.activeSection] || ""}</b>`;
        list.appendChild(banner);

        sourceData.forEach((item, index) => {
            const text = item.text || item.content || item.zekr || "";
            const timeLabel = this.getZekrTimeLabel(this.activeSection, item);
            const note = item.note || item.fadl || item.reference || "";
            const total = parseInt(item.count || item.repeat || 1, 10) || 1;
            const storageKey = `zekr_${this.activeSection}_${item.id || index}`;
            const savedVal = Storage.get(storageKey, total);
            const current = (typeof savedVal === "number" && !isNaN(savedVal)) ? savedVal : total;

            const card = document.createElement("div");
            card.className = `zekr-card ${current === 0 ? "completed" : ""}`;
            card.innerHTML = `
                <div class="zekr-header-meta">
                    <span class="zekr-index">ذكر رقم (${index + 1})</span>
                    <span class="zekr-target">التكرار: ${total}</span>
                </div>
                <div class="zekr-time-tag">${timeLabel}</div>
                <p class="zekr-text">${text}</p>
                ${note ? `<div class="zekr-note">${note}</div>` : ""}
                <div class="counter-box" onclick="AzkarController.decrement(${index}, ${total}, '${storageKey}')">
                    <span>اضغط للعد — المتبقي:</span>
                    <div class="count-circle">${current}</div>
                </div>
            `;
            list.appendChild(card);
        });
    },

    decrement(index, total, storageKey) {
        let current = parseInt(Storage.get(storageKey, total), 10);
        if (isNaN(current)) current = total;

        if (current > 0) {
            current--;
            Storage.set(storageKey, current);

            const settings = Storage.get("settings", Settings.defaults);
            if (settings.vibration && navigator.vibrate) {
                navigator.vibrate(35);
            }
            this.renderAzkar();
        }
    },

    showResetModal() {
        const modal = document.getElementById("confirmModal");
        if (modal) modal.style.display = "flex";
    },

    closeModal() {
        const modal = document.getElementById("confirmModal");
        if (modal) modal.style.display = "none";
    },

    executeReset() {
        const sourceData = (typeof azkarData !== "undefined" && azkarData[this.activeSection])
            ? azkarData[this.activeSection]
            : [];
        sourceData.forEach((item, index) => {
            const storageKey = `zekr_${this.activeSection}_${item.id || index}`;
            Storage.remove(storageKey);
        });
        this.closeModal();
        this.renderAzkar();
    },

    toggleTheme() {
        const isDarkNow = !document.body.classList.contains("dark-mode");
        Settings.toggleDarkMode(isDarkNow);
    },

    shareApp() {
        const text = "تطبيق المرجعية الإسلامية: أذكار ومكتبة ومواقيت في تطبيق واحد.";
        if (navigator.share) {
            navigator.share({
                title: "المرجعية الإسلامية",
                text: text,
                url: window.location.href
            }).catch(() => {});
        } else if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href).then(() => {
                alert("تم نسخ رابط التطبيق بنجاح");
            });
        }
    }
};

const Tasbeeh = {
    count: 0,

    load() {
        this.count = Storage.get("tasbeeh_count", 0);
        const el = document.getElementById("tasbeeh-counter");
        if (el) el.innerText = this.count;
    },

    increment() {
        this.count++;
        const el = document.getElementById("tasbeeh-counter");
        if (el) el.innerText = this.count;
        Storage.set("tasbeeh_count", this.count);

        const settings = Storage.get("settings", Settings.defaults);
        if (settings.vibration && navigator.vibrate) {
            navigator.vibrate(30);
        }
    },

    reset() {
        this.count = 0;
        const el = document.getElementById("tasbeeh-counter");
        if (el) el.innerText = this.count;
        Storage.set("tasbeeh_count", this.count);
    }
};

const Favorites = {
    toggle(item) {
        let favorites = Storage.get("favorites", []);
        const index = favorites.findIndex(f => f.id === item.id);
        if (index > -1) {
            favorites.splice(index, 1);
        } else {
            favorites.push(item);
        }
        Storage.set("favorites", favorites);
    },

    load() {
        const container = document.getElementById("favorites-list");
        if (!container) return;
        const favorites = Storage.get("favorites", []);
        container.innerHTML = "";
        favorites.forEach(item => {
            const div = document.createElement("div");
            div.className = "card";
            div.innerText = item.text;
            container.appendChild(div);
        });
    }
};

const Search = {
    perform() {
        const input = document.getElementById("search-input");
        const container = document.getElementById("search-results");
        if (!input || !container) return;

        const query = input.value.trim();
        container.innerHTML = "";

        if (!query || typeof AppData === "undefined") return;

        const results = AppData.filter(item => item.text.includes(query));
        results.forEach(item => {
            const div = document.createElement("div");
            div.className = "card";
            div.innerText = item.text;
            container.appendChild(div);
        });
    }
};

const Prayer = {
    times: {},
    meta: {},

    format12Hour(rawTime) {
        if (!rawTime) return "--:--";
        const clean = rawTime.split(" ")[0];
        const parts = clean.split(":");
        if (parts.length < 2) return clean;
        let h = parseInt(parts[0], 10);
        const m = parts[1];
        const suffix = h >= 12 ? "م" : "ص";
        h = h % 12 || 12;
        return `${h}:${m} ${suffix}`;
    },

    getTodayDateParam() {
        const now = new Date();
        const dd = String(now.getDate()).padStart(2, "0");
        const mm = String(now.getMonth() + 1).padStart(2, "0");
        const yyyy = now.getFullYear();
        return `${dd}-${mm}-${yyyy}`;
    },

    async reverseGeocode(lat, lng) {
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&accept-language=ar`, {
                headers: { "Accept": "application/json" }
            });
            if (!res.ok) return null;
            const json = await res.json();
            const addr = json.address || {};
            const city = addr.city || addr.town || addr.village || addr.state || addr.region || "";
            const country = addr.country || "";
            return { city, country, display: [city, country].filter(Boolean).join(" — ") };
        } catch (e) {
            return null;
        }
    },

    async fetchByCoords(lat, lng, method = 4) {
        const dateParam = this.getTodayDateParam();
        const url = `https://api.aladhan.com/v1/timings/${dateParam}?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&method=${method}`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("فشل الاتصال بخدمة مواقيت الصلاة");
        }
        const json = await response.json();
        if (!json || !json.data || !json.data.timings) {
            throw new Error("بيانات المواقيت غير مكتملة");
        }

        const geoInfo = await this.reverseGeocode(lat, lng);
        const hijri = json.data.date && json.data.date.hijri
            ? `${json.data.date.hijri.day} ${json.data.date.hijri.month.ar} ${json.data.date.hijri.year} هـ`
            : "";
        const gregorian = json.data.date && json.data.date.readable
            ? json.data.date.readable
            : dateParam;

        const payload = {
            times: json.data.timings,
            meta: {
                lat: Number(lat).toFixed(4),
                lng: Number(lng).toFixed(4),
                locationName: (geoInfo && geoInfo.display) ? geoInfo.display : `إحداثيات (${Number(lat).toFixed(2)}, ${Number(lng).toFixed(2)})`,
                timezone: (json.data.meta && json.data.meta.timezone) ? json.data.meta.timezone : "",
                hijri,
                gregorian,
                updatedAt: new Date().toLocaleTimeString("ar", { hour: "2-digit", minute: "2-digit" })
            }
        };

        this.times = payload.times;
        this.meta = payload.meta;
        Storage.set("prayer_data_v2", payload);
        return payload;
    },

    renderStatus(container, message, isError = false) {
        if (!container) return;
        container.innerHTML = `
            <div class="zekr-card" style="text-align:center; border-right-color: ${isError ? "#c0392b" : "#c5a059"};">
                <p style="font-size:18px; margin-bottom:12px;">${message}</p>
                <button class="nav-btn" style="background:#1e5631; color:#fff;" onclick="Prayer.loadTimes(true)">🔄 إعادة تحديد الموقع بدقة</button>
            </div>
        `;
    },

    renderTimings(container, payload) {
        if (!container || !payload || !payload.times) return;
        const { times, meta } = payload;
        const prayersMap = [
            { key: "Fajr", label: "الفجر" },
            { key: "Sunrise", label: "الشروق" },
            { key: "Dhuhr", label: "الظهر" },
            { key: "Asr", label: "العصر" },
            { key: "Maghrib", label: "المغرب" },
            { key: "Isha", label: "العشاء" }
        ];

        let html = `
            <div class="zekr-card" style="border-right-color:#c5a059;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                    <div>
                        <div style="font-weight:bold; color:#1e5631; font-size:18px;">📍 الموقع الحالي: ${meta.locationName || "تم التحديد"}</div>
                        <div style="font-size:14px; color:#666; margin-top:4px;">
                            ${meta.hijri ? `📅 ${meta.hijri}` : ""} ${meta.gregorian ? `| ${meta.gregorian}` : ""}
                        </div>
                        ${meta.timezone ? `<div style="font-size:13px; color:#666; margin-top:2px;">🕒 المنطقة الزمنية: ${meta.timezone}</div>` : ""}
                    </div>
                    <button class="nav-btn" style="background:#1e5631; color:#fff;" onclick="Prayer.loadTimes(true)">🔄 تحديث الموقع</button>
                </div>
            </div>
        `;

        prayersMap.forEach(p => {
            html += `
                <div class="zekr-card" style="display:flex; justify-content:space-between; align-items:center; padding:16px 20px;">
                    <b style="font-size:19px;">${p.label}</b>
                    <span style="color:#1e5631; font-weight:bold; font-size:19px;">${this.format12Hour(times[p.key])}</span>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    loadTimes(forceRefresh = false) {
        const container = document.getElementById("prayer-container") || document.getElementById("azkar-list");
        const titleEl = document.getElementById("section-title");
        if (titleEl) titleEl.innerText = "مواقيت الصلاة";

        const resetBtn = document.getElementById("reset-nav-btn");
        if (resetBtn) resetBtn.style.display = "none";

        if (document.getElementById("azkar-view") && !document.getElementById("prayer-container")) {
            App.openView("azkar");
        }

        const cached = Storage.get("prayer_data_v2", null);
        if (!forceRefresh && cached && cached.meta && cached.meta.gregorian && cached.times) {
            this.renderTimings(container, cached);
        }

        if (!navigator.geolocation) {
            this.renderStatus(container, "المتصفح لا يدعم تحديد الموقع الجغرافي (GPS).", true);
            return;
        }

        if (!cached) {
            this.renderStatus(container, "⏳ جاري تحديد موقعك الحالي والبلد والوقت بدقة...");
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    const freshData = await this.fetchByCoords(latitude, longitude);
                    this.renderTimings(container, freshData);
                } catch (err) {
                    this.renderStatus(container, "تعذر جلب المواقيت حالياً. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.", true);
                }
            },
            (error) => {
                let msg = "يرجى السماح بالوصول إلى الموقع (GPS) وتفعيل خدمة الموقع في الهاتف لتحديد مواقيت بلدك بدقة.";
                if (error && error.code === error.TIMEOUT) {
                    msg = "انتهت مهلة تحديد الموقع. تأكد من إشارة GPS وأعد المحاولة.";
                }
                this.renderStatus(container, msg, true);
            },
            {
                enableHighAccuracy: true,
                timeout: 12000,
                maximumAge: 0
            }
        );
    },

    loadFromStorage() {
        const cached = Storage.get("prayer_data_v2", null);
        if (cached && cached.times) {
            this.times = cached.times;
            this.meta = cached.meta || {};
        }
    }
};

const Qibla = {
    init() {
        if (window.DeviceOrientationEvent) {
            window.addEventListener("deviceorientationabsolute", this.handleOrientation, true);
        }
    },

    handleOrientation(event) {
        const heading = event.alpha;
        console.log("اتجاه الجهاز:", heading);
    }
};

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js")
            .then(() => console.log("Service Worker Registered"))
            .catch(err => console.log("SW Error:", err));
    });
}

document.addEventListener("DOMContentLoaded", () => {
    App.init();
});
