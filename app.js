const lessonText = document.querySelector('#lessonText');
const loadButton = document.querySelector('#loadButton');
const clearButton = document.querySelector('#clearButton');
const practiceSection = document.querySelector('#practiceSection');
const sentenceText = document.querySelector('#sentenceText');
const progressText = document.querySelector('#progressText');
const progressBar = document.querySelector('#progressBar');
const playButton = document.querySelector('#playButton');
const recordButton = document.querySelector('#recordButton');
const myAudioButton = document.querySelector('#myAudioButton');
const myAudio = document.querySelector('#myAudio');
const statusText = document.querySelector('#statusText');
const previousButton = document.querySelector('#previousButton');
const nextButton = document.querySelector('#nextButton');

let sentences = [];
let currentIndex = 0;
let mediaRecorder = null;
let chunks = [];

loadButton.addEventListener('click', () => {
  const saved = lessonText.value.trim();
  if (!saved) {
    statusText.textContent = '请先输入英文材料';
    lessonText.focus();
    return;
  }

  sentences = saved
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+|\n+/)
    .map(item => item.trim())
    .filter(Boolean);

  if (!sentences.length) return;
  currentIndex = 0;
  localStorage.setItem('shadowingLesson', saved);
  practiceSection.hidden = false;
  renderSentence();
  window.scrollTo({ top: practiceSection.offsetTop - 16, behavior: 'smooth' });
});

clearButton.addEventListener('click', () => {
  if (sentences.length && !confirm('确定清空当前练习和已保存的文本吗？')) return;
  lessonText.value = '';
  localStorage.removeItem('shadowingLesson');
  sentences = [];
  practiceSection.hidden = true;
  stopPlayback();
});

function renderSentence() {
  sentenceText.textContent = sentences[currentIndex];
  progressText.textContent = `${currentIndex + 1} / ${sentences.length}`;
  progressBar.style.width = `${((currentIndex + 1) / sentences.length) * 100}%`;
  previousButton.disabled = currentIndex === 0;
  nextButton.textContent = currentIndex === sentences.length - 1 ? '完成' : '下一句';
  myAudio.removeAttribute('src');
  myAudio.load();
  myAudioButton.disabled = true;
  statusText.textContent = '准备练习';
}

previousButton.addEventListener('click', () => {
  if (currentIndex > 0) {
    currentIndex--;
    renderSentence();
  }
});

nextButton.addEventListener('click', () => {
  if (currentIndex < sentences.length - 1) {
    currentIndex++;
    renderSentence();
  } else {
    statusText.textContent = '本课练习完成！';
  }
});

function stopPlayback() {
  window.speechSynthesis?.cancel();
}

playButton.addEventListener('click', () => {
  if (!('speechSynthesis' in window)) {
    statusText.textContent = '当前浏览器不支持系统朗读';
    return;
  }
  stopPlayback();
  const utterance = new SpeechSynthesisUtterance(sentences[currentIndex]);
  utterance.lang = 'en-US';
  utterance.rate = 0.85;
  utterance.onstart = () => statusText.textContent = '正在播放示范';
  utterance.onend = () => statusText.textContent = '示范播放完成';
  window.speechSynthesis.speak(utterance);
});

recordButton.addEventListener('click', async () => {
  if (mediaRecorder?.state === 'recording') {
    mediaRecorder.stop();
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    statusText.textContent = '当前浏览器不支持录音，请使用 HTTPS 或更新浏览器';
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    chunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = event => {
      if (event.data.size) chunks.push(event.data);
    };
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: mediaRecorder.mimeType || 'audio/webm' });
      myAudio.src = URL.createObjectURL(blob);
      myAudioButton.disabled = false;
      recordButton.classList.remove('recording');
      statusText.textContent = '录音完成，可以回放';
      stream.getTracks().forEach(track => track.stop());
    };
    mediaRecorder.start();
    recordButton.classList.add('recording');
    statusText.textContent = '正在录音，再次点击结束';
  } catch (error) {
    statusText.textContent = '无法使用麦克风，请检查浏览器权限';
  }
});

myAudioButton.addEventListener('click', () => {
  myAudio.play();
  statusText.textContent = '正在播放你的录音';
});
myAudio.addEventListener('ended', () => statusText.textContent = '录音播放完成');

const savedLesson = localStorage.getItem('shadowingLesson');
if (savedLesson) {
  lessonText.value = savedLesson;
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
