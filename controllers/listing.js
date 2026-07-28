const Listing = require("../models/listing");

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  console.log(allListings);
  res.render("listings/index.ejs", {allListings});
};

module.exports.renderNewForm =  (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async(req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate({path: "reviews", populate: {path: "author"}}).populate("owner");
    if(!listing){
        req.flash("error", "Listing you requested does not exist!");
       return res.redirect("/listings");
    }
    console.log(listing);
    res.render("listings/show.ejs", {listing});  
};

module.exports.createListing = async (req, res, next) => {
    let locationQuery = req.body.listing.location;
    
    // Default backup just in case
    let geometry = { type: 'Point', coordinates: [75.7873, 26.9124] }; 

    try {
        // Fetch dynamic coordinates based on user input
        const geocodeUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationQuery)}&format=json&limit=1`;
        const response = await fetch(geocodeUrl, {
            headers: { 'User-Agent': 'Wanderlust_App/1.0' }
        });

        if (response.ok) {
            const geocodeData = await response.json();
            if (geocodeData && geocodeData.length > 0) {
                // If API finds the location, overwrite the backup with real coordinates!
                geometry.coordinates = [
                    parseFloat(geocodeData[0].lon),
                    parseFloat(geocodeData[0].lat)
                ];
            }
        }
    } catch (err) {
        console.log("Geocoding Error: ", err.message);
    }

    // Save logic
    const newListing = new Listing(req.body.listing);
    newListing.geometry = geometry;
    newListing.owner = req.user._id;

    if (typeof req.file !== "undefined") {
        newListing.image = { url: req.file.path, filename: req.file.filename };
    } else {
        newListing.image = {
            url: "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            filename: "default_image"
        };
    }

    await newListing.save();

    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async(req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", {listing, originalImageUrl});
};

module.exports.updateListing = async(req, res) => {
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if(typeof req.file !== "undefined"){
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save();
    }
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};

