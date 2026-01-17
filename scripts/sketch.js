/***
 *
 * Some additional fixes have been added to this js file so that it uses poseNet
 * in the way I wished it did during the hackathon. I was running out of time so
 * I had to keep it super simple.
 *
 ***/

// variables
let video, poseNet, nose, leftEye, rightEye, cols, rows, noseImg, leftEyeImg, rightEyeImg;

let poses = [];
let trails = [];
let field = [];
let bars = [];

let a = 0;
let w = 0;
let numBars = 7;
let res = 15;

let notes = ["Db4", "F4", "A4", "C5", "Eb4", "D3", "F5"];
let playNotes = [];

let synth;
let audioStarted = false;

// preload
function preload() {
   img1 = loadImage("assets/face1.png");
   img2 = loadImage("assets/cowboy.png");
   img3 = loadImage("assets/face2.png");
   noseImg = loadImage("assets/noseImg.png");
}

// setup
function lowResSetup() {
   cols = width / res;
   rows = height / res;
   for (let i = 0; i < cols; i++) {
      let k = [];
      for (let j = 0; j < rows; j++) {
         k.push(0);
      }
      field.push(k);
   }
}

function triggerSynth(time) {
   if (!synth) return; // Guard clause

   for (let i = 0; i < numBars; i++) {
      if (bars[i].note != 0) {
         playNotes[i] = notes[i];
      } else {
         playNotes[i] = 0;
      }
   }
   console.log(playNotes);
   synth.triggerAttackRelease(playNotes, "8n");
}

function modelReady() {
   console.log("Model Is Ready!!!");
}

// functions to choose the images
function chooseImg1() {
   noseImg = img1;
}

function chooseImg2() {
   noseImg = img2;
}

function chooseImg3() {
   noseImg = img3;
}

function setup() {
   vidCanv = createCanvas(450, 450, WEBGL);
   vidCanv.parent("myVideoCanvas");
   video = createCapture(VIDEO);
   video.size(450, 450);
   video.hide();
   poseNet = ml5.poseNet(video, modelReady);

   //buttons
   btn1 = select("#btn1");
   btn2 = select("#btn2");
   btn3 = select("#btn3");

   // Audio start/stop toggle button
   let playAudioBtn = select(".playAudioBtn");

   if (playAudioBtn) {
      playAudioBtn.mousePressed(async () => {
         if (!audioStarted) {
            // START AUDIO
            try {
               await Tone.start();
               console.log("Tone.js is loading...");

               await Tone.loaded();
               console.log("Tone.js fully ready!");

               synth = new Tone.PolySynth(Tone.Synth, {
                  maxPolyphony: numBars,
               }).toDestination();

               Tone.Transport.scheduleRepeat(triggerSynth, "4n");
               Tone.Transport.start();
               audioStarted = true;

               playAudioBtn.html("Stop Audio 🔇");
            } catch (error) {
               console.error("Audio error:", error);
            }
         } else {
            // STOP AUDIO
            Tone.Transport.stop();
            audioStarted = false;
            playAudioBtn.html("Play Audio 🔊");
            console.log("Audio stopped!");
         }
      });
   }

   btn1.mousePressed(chooseImg1);
   btn2.mousePressed(chooseImg2);
   btn3.mousePressed(chooseImg3);

   poseNet.on("pose", function (results) {
      poses = results;
   });

   lowResSetup();

   w = width / numBars;
   for (let i = 0; i < numBars; i++) {
      bars.push(new Bar(w * i, w));
   }
}

// draw
function drawKeypoints() {
   if (poses.length > 0) {
      let pose = poses[0].pose;
      nose = pose.keypoints[0].position;
   }

   for (let i = 0; i < poses.length; i++) {
      let pose = poses[i].pose;
      for (let j = 0; j < pose.keypoints.length; j++) {
         let keypoint = pose.keypoints[j];
         if (keypoint.score > 0.2) {
            noStroke();
            fill(255, 116, 140);
            ellipse(keypoint.position.x, keypoint.position.y, 10, 10);

            for (let k = 0; k < bars.length; k++) {
               bars[k].display();
               for (let b = 0; b < numBars; b++) {
                  if (nose.x > bars[b].x && nose.x < bars[b].x + bars[b].w) {
                     bars[b].play();
                  } else {
                     bars[b].notPlay();
                  }
               }
            }
         }
      }
   }
}

function drawSkeleton() {
   for (let i = 0; i < poses.length; i++) {
      let skeleton = poses[i].skeleton;
      for (let j = 0; j < skeleton.length; j++) {
         let partA = skeleton[j][0];
         let partB = skeleton[j][1];
         stroke("#BFE6F6");
         line(partA.position.x, partA.position.y, partB.position.x, partB.position.y);
      }
   }
}

function drawPoses() {
   if (poses.length > 0) {
      let pose = poses[0].pose;

      // Get nose position (keypoint 0)
      let nosePos = pose.keypoints[0].position;

      // Get left eye position (keypoint 1)
      let leftEyePos = pose.keypoints[1].position;

      // Get right eye position (keypoint 2)
      let rightEyePos = pose.keypoints[2].position;

      // Draw the nose image centered on the nose keypoint
      if (nosePos.x && nosePos.y) {
         let imgSize = 60; // Adjust size as needed
         image(noseImg, nosePos.x - imgSize / 2, nosePos.y - imgSize / 2, imgSize, imgSize);
      }

      // Draw images on eyes
      if (leftEyePos.x && leftEyePos.y && leftEyeImg) {
         let eyeSize = 30;
         image(
            leftEyeImg,
            leftEyePos.x - eyeSize / 2,
            leftEyePos.y - eyeSize / 2,
            eyeSize,
            eyeSize,
         );
      }

      if (rightEyePos.x && rightEyePos.y && rightEyeImg) {
         let eyeSize = 30;
         image(
            rightEyeImg,
            rightEyePos.x - eyeSize / 2,
            rightEyePos.y - eyeSize / 2,
            eyeSize,
            eyeSize,
         );
      }
   }
}

function lowResDraw() {
   loadPixels();
   for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
         let x = i * res;
         let y = j * res;
         let c = color(
            pixels[(x + y * width) * 4],
            pixels[(x + y * width) * 4 + 1],
            pixels[(x + y * width) * 4 + 2],
         );
         let b = brightness(c);
         field[i][j] = b;
         fill(200, b, 200, 150);
         noStroke();
         rect(x, y, res, res);
      }
   }
}

function mirrorVideo() {
   translate(width, 0, 0);
   scale(-1, 1, 0);
}

function coolTint() {
   noStroke();
   rect(20, 20, width, height);
}

function draw() {
   translate(-width / 2, -height / 2, 0);
   mirrorVideo();
   image(video, 0, 0, width, height);
   lowResDraw();
   drawKeypoints();
   drawPoses();
   coolTint();
   drawSkeleton();

   // Display the bars
   for (let k = 0; k < bars.length; k++) {
      bars[k].display();
   }
}
