/**
 * UNDANGAN PERNIKAHAN DIGITAL - RIAN & SARAH
 * Vanilla JavaScript Logic
 */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================================
    // 1. PERSONALISASI NAMA TAMU (URL PARAMETER)
    // ==========================================================================
    const getGuestName = () => {
        const urlParams = new URLSearchParams(window.location.search);
        const guest = urlParams.get('to');
        const guestNameElement = document.getElementById('guest-name');
        
        if (guest) {
            // Mengubah nama dari URL (misal: "Bapak+Joni" menjadi "Bapak Joni")
            guestNameElement.textContent = decodeURIComponent(guest);
        } else {
            guestNameElement.textContent = "Tamu Undangan";
        }
    };
    getGuestName();

    // ==========================================================================
    // 2. PEMBUKAAN COVER & CONTROLLERS (AUDIO & SCROLL)
    // ==========================================================================
    const coverScreen = document.getElementById('cover-screen');
    const mainContent = document.getElementById('main-content');
    const btnOpenInvitation = document.getElementById('btn-open-invitation');
    const bgMusic = document.getElementById('bg-music');
    const musicControl = document.getElementById('music-control');
    const iconPlay = document.getElementById('icon-play');
    const iconPause = document.getElementById('icon-pause');

    // Kunci scroll body saat cover aktif
    document.body.classList.add('no-scroll');

    // Event buka undangan
    btnOpenInvitation.addEventListener('click', () => {
        // Hilangkan cover screen
        coverScreen.classList.add('dismissed');
        
        // Tampilkan main content & aktifkan scroll
        mainContent.classList.remove('hide-content');
        document.body.classList.remove('no-scroll');

        // Putar musik (Autoplay policy bypass)
        playMusic();

        // Trigger inisiasi animasi scroll agar langsung berjalan di bagian atas
        setTimeout(triggerScrollReveal, 200);
    });

    // Musik latar control logic
    let isPlaying = false;

    const playMusic = () => {
        bgMusic.play().then(() => {
            isPlaying = true;
            musicControl.classList.remove('spin-disabled');
            musicControl.classList.add('spin-active');
            iconPlay.classList.add('hidden');
            iconPause.classList.remove('hidden');
        }).catch(err => {
            console.log("Audio autoplay diblokir oleh browser, menunggu interaksi pengguna: ", err);
        });
    };

    const pauseMusic = () => {
        bgMusic.pause();
        isPlaying = false;
        musicControl.classList.remove('spin-active');
        musicControl.classList.add('spin-disabled');
        iconPause.classList.add('hidden');
        iconPlay.classList.remove('hidden');
    };

    musicControl.addEventListener('click', () => {
        if (isPlaying) {
            pauseMusic();
        } else {
            playMusic();
        }
    });

    // ==========================================================================
    // 3. COUNTDOWN TIMER (WAKTU NYATA)
    // ==========================================================================
    // Format tanggal target: "Month Day, Year Hours:Minutes:Seconds"
    // Tanggal target pernikahan: 18 Oktober 2026 pukul 08:00:00 WIB
    const targetDate = new Date("October 18, 2026 08:00:00").getTime();

    const updateCountdown = () => {
        const now = new Date().getTime();
        const difference = targetDate - now;

        // Elemen countdown
        const daysEl = document.getElementById('days');
        const hoursEl = document.getElementById('hours');
        const minutesEl = document.getElementById('minutes');
        const secondsEl = document.getElementById('seconds');

        if (difference < 0) {
            // Jika tanggal target telah lewat
            daysEl.textContent = "00";
            hoursEl.textContent = "00";
            minutesEl.textContent = "00";
            secondsEl.textContent = "00";
            return;
        }

        // Perhitungan waktu
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        // Format angka dua digit (01, 09, dsb)
        daysEl.textContent = days < 10 ? `0${days}` : days;
        hoursEl.textContent = hours < 10 ? `0${hours}` : hours;
        minutesEl.textContent = minutes < 10 ? `0${minutes}` : minutes;
        secondsEl.textContent = seconds < 10 ? `0${seconds}` : seconds;
    };

    // Jalankan timer setiap 1 detik
    setInterval(updateCountdown, 1000);
    updateCountdown(); // Jalankan sekali saat load agar tidak ada delay visual

    // ==========================================================================
    // 4. ANIMASI SAAT SCROLL (INTERSECTION OBSERVER)
    // ==========================================================================
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Berhenti memantau elemen ini jika sudah muncul sekali
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15, // Memicu animasi ketika 15% bagian elemen masuk layar
        rootMargin: "0px 0px -50px 0px" // Penyesuaian margin agar animasi terasa pas
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // Helper untuk memicu scroll check manual saat cover dibuka
    const triggerScrollReveal = () => {
        revealElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                el.classList.add('active');
            }
        });
    };

    // ==========================================================================
    // 5. NAVIGASI MELAYANG DENGAN ACTIVE STATE TRACKING
    // ==========================================================================
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.floating-nav .nav-item');

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.getAttribute('id');
                
                navItems.forEach(item => {
                    item.classList.remove('active');
                    if (item.getAttribute('href') === `#${sectionId}`) {
                        item.classList.add('active');
                    }
                });
            }
        });
    }, {
        threshold: 0.3, // 30% dari bagian section harus terlihat di layar
        rootMargin: "-20% 0px -50% 0px"
    });

    sections.forEach(section => navObserver.observe(section));

    // ==========================================================================
    // 6. GALERI FOTO DENGAN LIGHTBOX MODAL (MURNI JS)
    // ==========================================================================
    const galeriItems = document.querySelectorAll('.galeri-item');
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.querySelector('.lightbox-close');
    const lightboxPrev = document.querySelector('.lightbox-prev');
    const lightboxNext = document.querySelector('.lightbox-next');

    let currentImgIndex = 0;
    const imagesArray = [];

    // Kumpulkan semua link gambar dari elemen galeri
    galeriItems.forEach((item, index) => {
        const img = item.querySelector('.galeri-img');
        imagesArray.push({
            src: img.src,
            alt: img.alt || `Momen Pernikahan Rian & Sarah ${index + 1}`
        });

        // Event click untuk membuka lightbox
        item.addEventListener('click', () => {
            currentImgIndex = index;
            openLightbox();
        });
    });

    const openLightbox = () => {
        lightboxModal.style.display = "flex";
        updateLightboxImage();
        document.body.classList.add('no-scroll');
    };

    const closeLightbox = () => {
        lightboxModal.style.display = "none";
        document.body.classList.remove('no-scroll');
    };

    const updateLightboxImage = () => {
        const currentData = imagesArray[currentImgIndex];
        lightboxImg.src = currentData.src;
        lightboxCaption.textContent = currentData.alt;
    };

    const showNextImage = () => {
        currentImgIndex = (currentImgIndex + 1) % imagesArray.length;
        updateLightboxImage();
    };

    const showPrevImage = () => {
        currentImgIndex = (currentImgIndex - 1 + imagesArray.length) % imagesArray.length;
        updateLightboxImage();
    };

    // Event listeners untuk Lightbox controls
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxNext.addEventListener('click', showNextImage);
    lightboxPrev.addEventListener('click', showPrevImage);

    // Tutup lightbox jika mengklik area gelap di luar gambar
    lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) {
            closeLightbox();
        }
    });

    // Kontrol Keyboard untuk Lightbox (Aksesibilitas & Premium Feel)
    document.addEventListener('keydown', (e) => {
        if (lightboxModal.style.display === "flex") {
            if (e.key === "Escape") {
                closeLightbox();
            } else if (e.key === "ArrowRight") {
                showNextImage();
            } else if (e.key === "ArrowLeft") {
                showPrevImage();
            }
        }
    });

    // ==========================================================================
    // 7. RSVP & BUKU TAMU (LOCALSTORAGE SYSTEM)
    // ==========================================================================
    const rsvpForm = document.getElementById('form-rsvp');
    const ucapanList = document.getElementById('ucapan-list');
    const ucapanCountEl = document.getElementById('ucapan-count');

    // Helper: Mengubah timestamp ISO menjadi teks tanggal format Indonesia yang cantik
    const formatIndonesianDate = (dateString) => {
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', options) + ' WIB';
    };

    // Fungsi Render Daftar Ucapan
    const renderWishes = () => {
        // Ambil data dari LocalStorage
        const wishes = JSON.parse(localStorage.getItem('wedding_rsvp_list')) || [];
        
        // Update total ucapan
        ucapanCountEl.textContent = wishes.length;

        if (wishes.length === 0) {
            ucapanList.innerHTML = `<div class="no-message">Belum ada ucapan. Jadilah yang pertama memberikan doa restu!</div>`;
            return;
        }

        // Balik urutan agar ucapan terbaru berada di atas
        const sortedWishes = [...wishes].reverse();

        ucapanList.innerHTML = sortedWishes.map(wish => {
            const badgeClass = wish.attendance === 'hadir' ? 'badge-hadir' : 'badge-tidak';
            const badgeText = wish.attendance === 'hadir' ? 'Hadir' : 'Tidak Hadir';
            
            return `
                <div class="ucapan-item">
                    <div class="ucapan-header">
                        <span class="guest-sender">${escapeHTML(wish.name)}</span>
                        <span class="${badgeClass}">${badgeText}</span>
                    </div>
                    <span class="guest-time">${formatIndonesianDate(wish.timestamp)}</span>
                    <p class="guest-wish">${escapeHTML(wish.message)}</p>
                </div>
            `;
        }).join('');
    };

    // Helper: Mencegah serangan XSS dengan meng-escape input string HTML
    const escapeHTML = (str) => {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    };

    // Event Submit Form RSVP
    rsvpForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('name').value.trim();
        const attendanceInput = document.getElementById('attendance').value;
        const messageInput = document.getElementById('message').value.trim();

        if (!nameInput || !attendanceInput || !messageInput) {
            alert("Harap lengkapi semua bidang isian formulir!");
            return;
        }

        // Buat objek RSVP baru
        const newRsvp = {
            name: nameInput,
            attendance: attendanceInput,
            message: messageInput,
            timestamp: new Date().toISOString()
        };

        // Ambil data lama, tambahkan data baru, lalu simpan kembali
        const existingRsvps = JSON.parse(localStorage.getItem('wedding_rsvp_list')) || [];
        existingRsvps.push(newRsvp);
        localStorage.setItem('wedding_rsvp_list', JSON.stringify(existingRsvps));

        // Reset Formulir
        rsvpForm.reset();

        // Render Ulang Ucapan (tampil seketika tanpa refresh)
        renderWishes();

        // Scroll daftar ucapan ke bagian atas agar ucapan baru terlihat
        ucapanList.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // Render ucapan pertama kali saat halaman dimuat
    renderWishes();

});
