# This project has been made using Mediapipe and TensorflowJS

No python is used - Because errors were coming during conversion of model to TFJS

### If I wish to add more gestures like 0-9 then use the collection and training folder - It has all the stuff related to training and collection. After training put the obtained CSV file in collection & training folder and Dataset folder.After training I will get two files .json file and .weights.bin file put them in models folder and you are done

### If I collect the gestures for 0 to 9 also dont forget to modify the const labels array in recognition.js to 
```
const labels = [
    "A", "B", "C", "D", "E", "F", "G",
    "H", "I", "J", "K", "L", "M",
    "N", "O", "P", "Q", "R", "S",
    "T", "U", "V", "W", "X", "Y", "Z", "0", "1"....
];
```