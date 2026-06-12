const status = document.getElementById("status");
const trainBtn = document.getElementById("trainBtn");

trainBtn.addEventListener("click", async () => {

    status.textContent = "Loading CSV...";

    const response = await fetch("main.csv");
    const csvText = await response.text();

    const rows = csvText.trim().split("\n");

    const labels = [];
    const features = [];

    rows.forEach(row => {

        const cols = row.split(",");

        labels.push(cols[0]);

        features.push(
            cols.slice(1).map(Number)
        );

    });

    console.log("Samples:", features.length);
    console.log("Features per sample:", features[0].length);

    // ==========================
    // SHUFFLE DATASET
    // ==========================

    const combined = features.map((feature, index) => ({
        feature,
        label: labels[index]
    }));

    for (let i = combined.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [combined[i], combined[j]] =
            [combined[j], combined[i]];
    }

    const shuffledFeatures =
        combined.map(item => item.feature);

    const shuffledLabels =
        combined.map(item => item.label);

    // ==========================
    // LABEL ENCODING
    // ==========================

    const uniqueLabels =
        [...new Set(shuffledLabels)].sort();

    console.log("Classes:", uniqueLabels);

    const labelMap = {};

    uniqueLabels.forEach((label, index) => {
        labelMap[label] = index;
    });

    console.log("Label Map:", labelMap);

    const encodedLabels = shuffledLabels.map(
        label => labelMap[label]
    );

    const ys = tf.oneHot(
        encodedLabels,
        uniqueLabels.length
    );

    // console.log("Y Shape:", ys.shape);

    // ==========================
    // FEATURES TENSOR
    // ==========================

    const xs = tf.tensor2d(shuffledFeatures);

    // console.log("X Shape:", xs.shape);

    // ==========================
    // MODEL
    // ==========================

    const model = tf.sequential();

    model.add(
        tf.layers.dense({
            inputShape: [63],
            units: 128,
            activation: "relu"
        })
    );

    model.add(
        tf.layers.dropout({
            rate: 0.3
        })
    );

    model.add(
        tf.layers.dense({
            units: 64,
            activation: "relu"
        })
    );

    model.add(
        tf.layers.dropout({
            rate: 0.3
        })
    );

    model.add(
        tf.layers.dense({
            units: 26,
            activation: "softmax"
        })
    );

    model.compile({
        optimizer: "adam",
        loss: "categoricalCrossentropy",
        metrics: ["accuracy"]
    });

    // model.summary();

    // ==========================
    // TRAIN
    // ==========================

    status.textContent = "Training...";

    const history = await model.fit(
        xs,
        ys,
        {
            epochs: 20,
            batchSize: 32,
            validationSplit: 0.2,

            callbacks: {
                onEpochEnd: (epoch, logs) => {

                    console.log(
                        `Epoch ${epoch + 1}`,
                        `Loss: ${logs.loss.toFixed(4)}`,
                        `Accuracy: ${(logs.acc * 100).toFixed(2)}%`,
                        `Val Accuracy: ${(logs.val_acc * 100).toFixed(2)}%`
                    );

                    status.textContent =
                        `Epoch ${epoch + 1}/20 | Accuracy ${(logs.acc * 100).toFixed(2)}%`;
                }
            }
        }
    );

    console.log("Training Complete");
    console.log("Label Map:", labelMap);
    console.log(
        "Final Training Accuracy:",
        (history.history.acc.at(-1) * 100).toFixed(2) + "%"
    );

    console.log(
        "Final Validation Accuracy:",
        (history.history.val_acc.at(-1) * 100).toFixed(2) + "%"
    );
    await model.save("downloads://speakidea_model");

    console.log("Model downloaded successfully");
    status.textContent =
        "Training Complete!";
});