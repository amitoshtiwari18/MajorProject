const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
  await mongoose.connect(MONGO_URL);
}

main()
  .then(() => {
    console.log("connect to db");
  })
  .catch((err) => {
    console.log(err);
  });

const initDB = async () => {
  await Listing.deleteMany({});
  
  initData.data = initData.data.map((obj) => {
    let imageUrl = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1";
    if (typeof obj.image === "string") {
      imageUrl = obj.image;
    } else if (obj.image && obj.image.url) {
      imageUrl = obj.image.url;
    }

    return {
      ...obj,
      price: obj.price || 1200,
      owner: new mongoose.Types.ObjectId("6a5ddbc3e09d2a85753600f3"), // Your specific MongoDB User ID
      image: {
        filename: "listingimage",
        url: imageUrl
      },
      geometry: {
        type: "Point",
        coordinates: [72.8197, 19.3919] // Default coordinates (e.g., local region)
      }
    };
  });

  await Listing.insertMany(initData.data);
  console.log("data was initialized");
};

initDB();