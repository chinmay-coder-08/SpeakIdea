const labels = [
    "A", "B", "C", "D", "E", "F", "G",
    "H", "I", "J", "K", "L", "M",
    "N", "O", "P", "Q", "R", "S",
    "T", "U", "V", "W", "X", "Y", "Z"
];
const confidenceBar =
    document.getElementById("confidenceBar");

const confidenceText =
    document.getElementById("confidenceText");
const sentenceText =
    document.getElementById("sentenceText");

let sentence = "";
updateSentenceDisplay();


let stableLetter = "";
let stableStartTime = 0;

let lastAddedTime = 0;

const HOLD_TIME = 1000;
const COOLDOWN_TIME = 1500;
let model = null;
console.log("APPJS")
async function loadModel() {

    model = await tf.loadLayersModel(
        "../models/speakidea_model.json"
    );

    console.log("✅ Model Loaded");
}

loadModel();

const videoElement =
    document.querySelector(".input_video");

const canvasElement =
    document.querySelector(".output_canvas");

const canvasCtx =
    canvasElement.getContext("2d");

const predictionElement =
    document.getElementById("prediction");

const hands = new Hands({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});

hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
});
function updateSentenceDisplay() {

    sentenceText.textContent =
        sentence;
}
hands.onResults(onResults);
function onResults(results) {

    canvasCtx.save();

    canvasCtx.clearRect(
        0,
        0,
        canvasElement.width,
        canvasElement.height
    );

    canvasCtx.drawImage(
        results.image,
        0,
        0,
        canvasElement.width,
        canvasElement.height
    );

    if (
        results.multiHandLandmarks &&
        results.multiHandLandmarks.length > 0
    ) {

        const landmarks =
            results.multiHandLandmarks[0];

        drawConnectors(
            canvasCtx,
            landmarks,
            HAND_CONNECTIONS
        );

        drawLandmarks(
            canvasCtx,
            landmarks
        );

        if (model) {

            const wrist =
                landmarks[0];

            let features = [];

            landmarks.forEach(point => {

                features.push(
                    point.x - wrist.x
                );

                features.push(
                    point.y - wrist.y
                );

                features.push(
                    point.z - wrist.z
                );

            });

            const input =
                tf.tensor2d([features]);
            console.log(features.length);
            const prediction =
                model.predict(input);

            const probabilities =
                prediction.dataSync();

            let maxIndex = 0;

            for (
                let i = 1;
                i < probabilities.length;
                i++
            ) {

                if (
                    probabilities[i] >
                    probabilities[maxIndex]
                ) {
                    maxIndex = i;
                }
            }

            const confidence =
                probabilities[maxIndex] * 100;

            const predictedLetter =
                labels[maxIndex];

            predictionElement.textContent =
                predictedLetter;

            confidenceText.textContent =
                confidence.toFixed(1) + "%";

            confidenceBar.style.width =
                confidence + "%";

            const now = Date.now();

            if (confidence >= 90) {

                if (predictedLetter !== stableLetter) {

                    stableLetter =
                        predictedLetter;

                    stableStartTime =
                        now;
                }

                else {

                    const heldTime =
                        now - stableStartTime;

                    const cooldownPassed =
                        now - lastAddedTime;

                    if (
                        heldTime >= HOLD_TIME &&
                        cooldownPassed >= COOLDOWN_TIME
                    ) {

                        sentence += predictedLetter;
                        updateSentenceDisplay();
                        lastAddedTime =
                            now;

                        stableStartTime =
                            now;
                    }
                }
            }
            else {

                stableLetter = "";
            }


            input.dispose();
            prediction.dispose();
        }

    } else {

        predictionElement.textContent =
            "-";

        confidenceText.textContent =
            "0%";

        confidenceBar.style.width =
            "0%";

    }

    canvasCtx.restore();
}

const camera = new Camera(videoElement, {
    onFrame: async () => {
        await hands.send({
            image: videoElement
        });
    },
    width: 800,
    height: 600
});

camera.start();

document
    .getElementById("clearBtn")
    .addEventListener("click", () => {

        sentence = "";
        updateSentenceDisplay();
    });

document
    .getElementById("backspaceBtn")
    .addEventListener("click", () => {

        sentence =
            sentence.slice(0, -1);
        updateSentenceDisplay();
    });

// document
//     .getElementById("speakBtn")
//     .addEventListener("click", () => {

//         if (!sentence.trim()) return;

//         const utterance =
//             new SpeechSynthesisUtterance(
//                 sentence
//             );

//         speechSynthesis.speak(
//             utterance
//         );
//     });

document
    .getElementById("spaceBtn")
    .addEventListener("click", () => {

        sentence += " ";
        updateSentenceDisplay();
    });

document
    .getElementById("copyBtn")
    .addEventListener("click", async () => {

        await navigator.clipboard.writeText(
            sentence
        );

        const btn =
            document.getElementById("copyBtn");

        btn.textContent = "Copied!";

        setTimeout(() => {

            btn.textContent = "Copy";

        }, 1500);
    });