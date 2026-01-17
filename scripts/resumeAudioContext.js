let audioContext;

function initAudioContext() {
   if (!audioContext) {
      audioContext = new AudioContext();
   } else {
      audioContext.resume();
   }
}

document.addEventListener("DOMContentLoaded", function () {
   const btn = document.querySelector(".playAudioBtn");
   if (btn) {
      btn.addEventListener("click", function () {
         initAudioContext();
      });
   }
});
