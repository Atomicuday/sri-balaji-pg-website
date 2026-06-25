document.addEventListener('DOMContentLoaded', () => {
    // 1. Smooth Scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== "#" && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if(target) target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // 2. Dynamic Google Sheet Gallery
    const SHEET_ID = '1tQQ4jdCsNDgzPzUbRq9ixiuuYWXvmMYoad9b8awOxGE';
    const API_URL = `https://opensheet.elk.sh/${SHEET_ID}/Sheet1`;

    const homeGallery = document.getElementById('gallery-container');
    const fullGallery = document.getElementById('full-gallery-container');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxIframe = document.getElementById('lightbox-iframe');

    function getDriveId(url) {
        if (!url) return null;
        const match = url.match(/\/d\/(.+?)\/(view|edit|preview)/) || url.match(/id=(.+?)(&|$)/);
        return match ? match[1] : null;
    }

    async function fetchGallery() {
        try {
            const response = await fetch(API_URL);
            const data = await response.json();
            if (data.length === 0) return;

            if (homeGallery) {
                homeGallery.innerHTML = '';
                data.slice(0, 3).forEach((item, index) => renderItem(item, index, homeGallery, true));
            }
            if (fullGallery) {
                fullGallery.innerHTML = '';
                data.forEach((item, index) => renderItem(item, index, fullGallery, false));
            }
        } catch (error) { console.error('Gallery Error:', error); }
    }

    function renderItem(item, index, container, isMosaic) {
        const rawUrl = item.MediaURL || item.mediaurl;
        const type = (item.MediaType || item.mediatype || "image").toLowerCase();
        const driveId = getDriveId(rawUrl);

        if (driveId) {
            const div = document.createElement('div');
            div.className = (isMosaic && index === 0) ? 'm-item tall' : 'm-item';
            if (type.includes('video')) {
                div.innerHTML = `<img src="https://lh3.googleusercontent.com/d/${driveId}" class="gallery-item"><div class="video-play-icon"><i class="fas fa-play-circle"></i></div>`;
                div.onclick = () => openLightbox(driveId, 'drive-video');
            } else {
                const src = `https://lh3.googleusercontent.com/d/${driveId}`;
                div.innerHTML = `<img src="${src}" class="gallery-item" loading="lazy">`;
                div.onclick = () => openLightbox(src, 'img');
            }
            container.appendChild(div);
        }
    }

    window.openLightbox = (source, mode) => {
        lightbox.style.display = 'flex';
        lightboxImg.style.display = 'none';
        lightboxIframe.style.display = 'none';
        if (mode === 'img') { lightboxImg.style.display = 'block'; lightboxImg.src = source; } 
        else { lightboxIframe.style.display = 'block'; lightboxIframe.src = `https://drive.google.com/file/d/${source}/preview`; }
    };

    window.closeLightbox = () => { lightbox.style.display = 'none'; lightboxIframe.src = ""; };
    if(lightbox) lightbox.onclick = (e) => { if (e.target === lightbox) closeLightbox(); };

    fetchGallery();

    function updateGate() {
        const now = new Date();
        const hr = now.getHours();
        const statusText = document.querySelector('#gateCloseCard .gate-card-value');
        const card = document.getElementById('gateCloseCard');
        if (statusText && card) {
            if (hr >= 23 || hr < 6) { card.style.background = "#555"; statusText.innerText = "Closed Now"; } 
            else { card.style.background = "var(--saffron)"; statusText.innerText = "11:00 PM Close"; }
        }
    }
    updateGate();

    function updateActiveMeal() {
        const now = new Date();
        const hr = now.getHours() + (now.getMinutes() / 60);
        
        const b = document.getElementById('breakfast-card');
        const l = document.getElementById('lunch-card');
        const d = document.getElementById('dinner-card');
        if (b) b.classList.remove('active-meal');
        if (l) l.classList.remove('active-meal');
        if (d) d.classList.remove('active-meal');

        if (hr >= 7.5 && hr <= 9.5) {
            if (b) b.classList.add('active-meal');
        } else if (hr >= 13.0 && hr <= 14.5) {
            if (l) l.classList.add('active-meal');
        } else if (hr >= 19.5 && hr <= 22.0) {
            if (d) d.classList.add('active-meal');
        }
    }
    updateActiveMeal();
    // Refresh every minute
    setInterval(updateActiveMeal, 60000);

    // 3. Booking Modal Handlers
    window.openBookingModal = (roomType, price) => {
        const modal = document.getElementById('bookingModal');
        const select = document.getElementById('bookingSharing');
        if (modal) {
            modal.classList.add('active');
            if (select) {
                for (let i = 0; i < select.options.length; i++) {
                    if (select.options[i].value.toLowerCase().includes(roomType.toLowerCase())) {
                        select.selectedIndex = i;
                        break;
                    }
                }
            }
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const tomorrowStr = tomorrow.toISOString().split('T')[0];
            const dateInput = document.getElementById('bookingDate');
            if (dateInput) dateInput.value = tomorrowStr;
        }
    };

    window.closeBookingModal = () => {
        const modal = document.getElementById('bookingModal');
        if (modal) modal.classList.remove('active');
    };

    window.closeBookingModalOnOutsideClick = (event) => {
        const modal = document.getElementById('bookingModal');
        if (event.target === modal) {
            closeBookingModal();
        }
    };

    window.submitBookingInquiry = (event) => {
        event.preventDefault();
        const name = document.getElementById('bookingName').value;
        const sharing = document.getElementById('bookingSharing').value;
        const date = document.getElementById('bookingDate').value;
        
        const dateObj = new Date(date);
        const formattedDate = dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

        const message = `Hello Sri Balaji PG! I would like to book a room.\n\n Name: ${name}\n Room Type: ${sharing}\n Expected Move-in Date: ${formattedDate}\n\nCould you please let me know about vacancies?`;
        
        const encodedMsg = encodeURIComponent(message);
        window.open(`https://wa.me/919632384527?text=${encodedMsg}`, '_blank');
        closeBookingModal();
    };
});
