let collecting = false;
let currentGestureSamples = 0;
let lastCaptureTime = 0;

let dataset = [];

const sampleCount =
    document.getElementById("sampleCount");

const gestureSelect =
    document.getElementById("gestureSelect");

const startBtn =
    document.getElementById("startBtn");

const stopBtn =
    document.getElementById("stopBtn");

const downloadBtn =
    document.getElementById("downloadBtn");

startBtn.addEventListener("click", () => {

    currentGestureSamples = 0;

    sampleCount.textContent = 0;

    lastCaptureTime = 0;

    collecting = true;
});



// A-Z
for (let i = 65; i <= 90; i++) {

    const option =
        document.createElement("option");

    option.value =
        String.fromCharCode(i);

    console.log(String.fromCharCode(i))

    option.textContent =
        String.fromCharCode(i);

    gestureSelect.appendChild(option);
}

// 0-9
for (let i = 0; i <= 9; i++) {

    const option =
        document.createElement("option");

    option.value = i;

    option.textContent = i;

    gestureSelect.appendChild(option);
}


function downloadCSV() {

    let csvContent = "";

    dataset.forEach(row => {

        csvContent +=
            row.join(",") + "\n";

    });

    const blob = new Blob(
        [csvContent],
        { type: "text/csv" }
    );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download =
        "gesture_dataset.csv";
    // a.download =
    //     gestureSelect.value + "_dataset.csv";
    a.click();

    URL.revokeObjectURL(url);
}


downloadBtn.addEventListener(
    "click",
    downloadCSV
);
stopBtn.addEventListener("click", () => {
    collecting = false;
});


const videoElement =
    document.querySelector(".input_video");

const canvasElement =
    document.querySelector(".output_canvas");

const canvasCtx =
    canvasElement.getContext("2d");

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

    if (results.multiHandLandmarks) {

        for (const landmarks of results.multiHandLandmarks) {

            drawConnectors(
                canvasCtx,
                landmarks,
                HAND_CONNECTIONS
            );

            drawLandmarks(
                canvasCtx,
                landmarks
            );
        }
    }
    if (
        collecting &&
        results.multiHandLandmarks &&
        results.multiHandLandmarks.length > 0
    ) {

        const now = Date.now();

        if (now - lastCaptureTime < 100) {
            return;
        }

        lastCaptureTime = now;

        const landmarks =
            results.multiHandLandmarks[0];

        const label =
            gestureSelect.value;

        let row = [label];

        const wrist = landmarks[0];

        landmarks.forEach(point => {

            row.push(point.x - wrist.x);
            row.push(point.y - wrist.y);
            row.push(point.z - wrist.z);

        });

        dataset.push(row);

        currentGestureSamples++;

        sampleCount.textContent =
            currentGestureSamples;

        if (currentGestureSamples >= 250) {
            collecting = false;
            currentGestureSamples = 0;
            alert(
                gestureSelect.value +
                " completed!"
            );

            return;
        }
    }
    canvasCtx.restore();
    if (results.multiHandLandmarks) {
        console.log(results.multiHandLandmarks[0]);
    }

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
