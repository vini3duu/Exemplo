/* -------------------------
  Basic initializations:
  - Swiper carousel (CDN)
  - Voice recording (MediaRecorder)
  - Upload audio handling
  - Spotify button open
  - Download as image (html2canvas)
--------------------------*/

document.addEventListener('DOMContentLoaded', () => {
  /* ========== SWIPER (carousel) ========== */
  const swiper = new Swiper('.mySwiper', {
    slidesPerView: 1,
    spaceBetween: 10,
    loop: true,
    lazy: true,
    autoplay: {
      delay: 3500,
      disableOnInteraction: false,
      pauseOnMouseEnter: true,
    },
    pagination: {
      el: '.swiper-pagination',
      clickable: true
    },
    navigation: {
      nextEl: '.swiper-button-next',
      prevEl: '.swiper-button-prev',
    },
    keyboard: {
      enabled: true,
      onlyInViewport: true,
    },
  });

  /* ========== CONTENT EDITABLE: save placeholder behavior ========== */
  const editable = document.getElementById('editableMessage');
  editable.addEventListener('input', () => {
    // Could save to localStorage for persistence if desired
    // localStorage.setItem('vcard_message', editable.innerHTML);
  });

  /* ========== SPOTIFY BUTTON ========== */
  const spotifyInput = document.getElementById('spotifyInput');
  const spotifyOpen = document.getElementById('spotifyOpen');
  spotifyOpen.addEventListener('click', () => {
    let url = spotifyInput.value.trim() || 'https://open.spotify.com/track/YOUR_LINK_HERE';
    // Basic validation
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    window.open(url, '_blank', 'noopener');
  });

  /* ========== DOWNLOAD AS IMAGE (html2canvas) ========== */
  const downloadBtn = document.getElementById('downloadBtn');
  downloadBtn.addEventListener('click', async () => {
    // Temporarily remove focus outlines
    document.activeElement?.blur();
    const card = document.querySelector('.card');
    const scale = 2;
    const opts = { scale, useCORS: true, backgroundColor: null, logging: false };
    try {
      const canvas = await html2canvas(card, opts);
      const link = document.createElement('a');
      link.download = 'ele-e-ela-card.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      alert('Error generating image: ' + err.message);
    }
  });

  /* ========== COPY SHAREABLE TEXT (simple) ========== */
  const copyBtn = document.getElementById('copyBtn');
  copyBtn.addEventListener('click', async () => {
    const message = editable.innerText.trim();
    const spotify = spotifyInput.value.trim() || 'https://open.spotify.com/track/YOUR_LINK_HERE';
    const text = `Ele & Ela\n\n${message}\n\nListen: ${spotify}`;
    try {
      await navigator.clipboard.writeText(text);
      alert('Shareable text copied to clipboard!');
    } catch (e) {
      alert('Could not copy automatically. Please select and copy manually.');
    }
  });

  /* ========== AUDIO: Recording and Upload ========== */
  let mediaRecorder = null;
  let recordedChunks = [];
  const recordBtn = document.getElementById('recordBtn');
  const playback = document.getElementById('playback');
  const audioPlayer = document.getElementById('audioPlayer');
  const audioUpload = document.getElementById('audioUpload');
  const deleteAudio = document.getElementById('deleteAudio');
  const durationLabel = document.getElementById('durationLabel');

  // Helper to show audio
  function showAudioBlob(blob) {
    const url = URL.createObjectURL(blob);
    playback.src = url;
    playback.onloadedmetadata = () => {
      durationLabel.textContent = formatTime(playback.duration || 0);
      audioPlayer.hidden = false;
    };
  }

  // Format seconds to M:SS
  function formatTime(sec) {
    if (!isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  // Toggle recording
  recordBtn.addEventListener('click', async () => {
    if (recordBtn.dataset.recording === 'true') {
      // stop
      mediaRecorder && mediaRecorder.state !== 'inactive' && mediaRecorder.stop();
      recordBtn.dataset.recording = 'false';
      recordBtn.textContent = 'VOICE MESSAGE';
      recordBtn.setAttribute('aria-pressed', 'false');
      return;
    }

    // Start recording
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Your browser does not support audio recording.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(stream);
      recordedChunks = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'audio/webm' });
        showAudioBlob(blob);
        // stop tracks to free mic
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.start();
      recordBtn.dataset.recording = 'true';
      recordBtn.textContent = 'Recording... Click to stop';
      recordBtn.setAttribute('aria-pressed', 'true');
    } catch (err) {
      alert('Could not start recording: ' + err.message);
    }
  });

  // Delete audio
  deleteAudio.addEventListener('click', () => {
    playback.src = '';
    audioPlayer.hidden = true;
    durationLabel.textContent = '0:00';
  });

  // Upload audio file handling
  audioUpload.addEventListener('change', (evt) => {
    const file = evt.target.files && evt.target.files[0];
    if (!file) return;
    const allowed = ['audio/mp3','audio/mpeg','audio/wav','audio/webm','audio/ogg'];
    if (!allowed.includes(file.type)) {
      alert('Unsupported file type. Use mp3 or wav if possible.');
    }
    const blob = file;
    showAudioBlob(blob);
  });

  /* ========== Accessibility: ensure keyboard focus for main elements ========== */
  // make contentEditable area focusable
  editable.setAttribute('tabindex', '0');

});
